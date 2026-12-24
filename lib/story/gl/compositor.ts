// WebGL2 compositor: one full screen triangle, two texture slots, one fragment shader (shaders.ts).
// Textures are cached by key (a still name, a frame, the hero loop) and reused, so a frame is uploaded once.
import { FRAG, VERT } from "./shaders";
import { diag } from "../diag";

export type Layer = {
  key: string;
  src: TexImageSource;
  w: number;
  h: number;
  zoom?: number;
  /** stepped back (zoom under 1): how deep the edge melts into plain ground, share of the height */
  melt?: number;
  ox?: number; // zoom origin in image uv
  oy?: number;
  sx?: number; // crop centre shift in image uv
  sy?: number;
  live?: boolean; // video: upload again on every draw
};

export const MODE = { none: 0, crossfade: 1, breakup: 2, flood: 3, burn: 4, paper: 5, crumble: 6, rise: 7, portal: 8, film: 9 } as const;

export type DrawState = {
  a: Layer;
  b?: Layer | null;
  mode: number;
  t: number;
  dither?: number;
  /** crumble: cell size in CSS pixels, and the edge it starts from (ellipse in image uv: cx, cy, rx, ry) */
  cell?: number;
  edge?: [number, number, number, number];
  /** film: the movement atlas, the tile for this pair of frames and the largest movement in it */
  flow?: { atlas: Layer; tile: [number, number, number, number]; max: number };
  flood?: { x: number; y: number };
  flash?: { x: number; y: number; amt: number };
  drift?: number;
  /** portal: the ring's centre in screen uv and its radius in screen heights; b shows inside it */
  portal?: { x: number; y: number; r: number };
  /** bare paper behind the words: edge (screen x where it has gone), strength 0 to 1, side -1 left, 1 right */
  veil?: { edge: number; amt: number; side: number };
  time: number;
};

type Tex = { tex: WebGLTexture; used: number; w: number; h: number };

const LAPIS: [number, number, number] = [0x1e / 255, 0x3a / 255, 0x8f / 255];
const GLOW: [number, number, number] = [0.98, 0.78, 0.36];
const MAX_TEX = 12;

export class Compositor {
  readonly gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private cache = new Map<string, Tex>();
  private tick = 0;
  private dpr = 1;
  private soft = 1;

  static create(canvas: HTMLCanvasElement): Compositor | null {
    const gl = canvas.getContext("webgl2", {
      alpha: false, antialias: false, depth: false, stencil: false,
      premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance",
    });
    if (!gl) {
      diag.webgl2("getContext(\"webgl2\") returned null (WebGL2 off or blocked on this device)");
      return null;
    }
    try {
      const c = new Compositor(gl);
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      diag.webgl2(String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)));
      return c;
    } catch (e) {
      diag.webgl2(`shader or program failed: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }
  }

  private constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    const vs = this.shader(gl.VERTEX_SHADER, VERT);
    const fs = this.shader(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    this.prog = prog;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const n of [
      "uA", "uB", "uRes", "uAspect", "uZoom", "uPan", "uShift", "uMode", "uT", "uDither", "uPixelSize", "uLapis",
      "uFloodOrigin", "uFlood", "uDot", "uDotSize", "uBurn", "uBurnEdge", "uGlow", "uFlash", "uPaper",
      "uFringe", "uPast", "uTime", "uDrift", "uCell", "uEdge", "uPortal", "uVeil", "uFlow", "uTile", "uFlowMax",
    ]) this.u[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.u.uA, 0);
    gl.uniform1i(this.u.uB, 1);
    gl.uniform1i(this.u.uFlow, 2);
    gl.uniform3fv(this.u.uLapis, LAPIS);
    gl.uniform3fv(this.u.uGlow, GLOW);
    gl.uniform1f(this.u.uBurnEdge, 0.07);
    gl.uniform1f(this.u.uPaper, 1);
    gl.uniform1f(this.u.uDrift, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  private shader(type: number, src: string) {
    const gl = this.gl;
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  }

  /** Paint fewer pixels from now on: the machine is dropping frames. */
  soften() { this.soft = Math.max(0.5, this.soft * 0.82); }

  /** Match the canvas to its CSS size; device pixels capped so the shader stays cheap on big screens. */
  resize(canvas: HTMLCanvasElement) {
    const full = Math.min(window.devicePixelRatio || 1, 1.5);
    this.dpr = Math.max(Math.min(full, full > 1 ? 1 : 0.75), full * this.soft);
    const w = Math.min(2560, Math.round(canvas.clientWidth * this.dpr));
    const h = Math.round((w / Math.max(1, canvas.clientWidth)) * canvas.clientHeight);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
    this.dpr = w / Math.max(1, canvas.clientWidth);
  }

  private bind(unit: number, layer: Layer) {
    const gl = this.gl;
    let t = this.cache.get(layer.key);
    const fresh = !t;
    if (!t) {
      // a full cache hands its oldest texture on: writing into it is much cheaper than making a new one per frame
      t = (this.cache.size >= MAX_TEX ? this.evict() : null) ?? { tex: gl.createTexture()!, used: 0, w: 0, h: 0 };
      this.cache.set(layer.key, t);
    }
    t.used = ++this.tick;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    if (fresh || layer.live) {
      const made = t.w === 0;
      if (t.w === layer.w && t.h === layer.h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, layer.src);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.src);
      t.w = layer.w;
      t.h = layer.h;
      if (made) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      }
    }
  }

  private evict(): Tex | null {
    let oldest: string | null = null;
    let min = Infinity;
    for (const [k, v] of this.cache) if (v.used < min) { min = v.used; oldest = k; }
    const t = oldest ? this.cache.get(oldest)! : null;
    if (oldest) this.cache.delete(oldest);
    return t;
  }

  draw(s: DrawState) {
    const gl = this.gl;
    const u = this.u;
    const b = s.b ?? s.a;
    this.bind(0, s.a);
    this.bind(1, b);
    if (s.flow) {
      this.bind(2, s.flow.atlas);
      gl.uniform4f(u.uTile, ...s.flow.tile);
      gl.uniform1f(u.uFlowMax, s.flow.max);
    }
    gl.uniform2f(u.uRes, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform4f(u.uAspect, s.a.w, s.a.h, b.w, b.h);
    gl.uniform2f(u.uZoom, s.a.zoom ?? 1, b.zoom ?? 1);
    gl.uniform4f(u.uPan, s.a.ox ?? 0.5, s.a.oy ?? 0.5, b.ox ?? 0.5, b.oy ?? 0.5);
    gl.uniform4f(u.uShift, s.a.sx ?? 0, s.a.sy ?? 0, b.sx ?? 0, b.sy ?? 0);
    const mode = s.b ? s.mode : MODE.none;
    gl.uniform1i(u.uMode, mode);
    gl.uniform1f(u.uT, s.t);
    gl.uniform1f(u.uFlood, s.t);
    gl.uniform1f(u.uBurn, s.t);
    gl.uniform1f(u.uDither, s.dither ?? 0);
    gl.uniform1f(u.uPixelSize, 64 * this.dpr);
    gl.uniform1f(u.uDot, 1);
    gl.uniform1f(u.uDotSize, 9 * this.dpr);
    gl.uniform2f(u.uFloodOrigin, s.flood?.x ?? 0.5, s.flood?.y ?? 0.5);
    gl.uniform3f(u.uFlash, s.flash?.x ?? 0.5, s.flash?.y ?? 0.5, s.flash?.amt ?? 0);
    gl.uniform1f(u.uFringe, (gl.drawingBufferWidth < gl.drawingBufferHeight ? 0.5 : 1.3) * this.dpr);
    gl.uniform1f(u.uTime, s.time);
    gl.uniform1f(u.uDrift, s.drift ?? 1);
    const past = (l: Layer) => ((l.zoom ?? 1) < 1 ? l.melt ?? 0.045 : 0);
    gl.uniform2f(u.uPast, past(s.a), past(b));
    gl.uniform1f(u.uCell, (s.cell ?? 28) * this.dpr);
    const e = s.edge ?? [0.5, 0.5, 0.5, 0.5];
    gl.uniform4f(u.uEdge, e[0], e[1], e[2], e[3]);
    gl.uniform3f(u.uPortal, s.portal?.x ?? 0.5, s.portal?.y ?? 0.5, s.portal?.r ?? 0);
    gl.uniform3f(u.uVeil, s.veil?.edge ?? 0.5, s.veil?.amt ?? 0, s.veil?.side ?? -1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    for (const v of this.cache.values()) this.gl.deleteTexture(v.tex);
    this.cache.clear();
    this.gl.deleteProgram(this.prog);
  }
}
