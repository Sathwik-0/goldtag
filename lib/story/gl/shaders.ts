// The one fragment shader of the story canvas (HANDOFF.md, WebGL2 compositor). Written fresh for Goldtag.
// Two image slots (uA current, uB next), every effect driven by uniforms:
//   cover and pan (uZoom, uPan, uAspect), dither breakup (uDither, uPixelSize, uLapis), pixel flood
//   (uFloodOrigin, uFlood), halftone (uDot, uDotSize), noise burn (uBurn, uBurnEdge, uGlow), paper (uPaper),
//   rainbow fringe (uFringe), grain and drift (uTime, uDrift).
// uMode picks how A and B meet: 0 A only, 1 crossfade, 2 breakup (edges into lapis pixels), 3 pixel flood,
// 4 noise burn, 5 paper draw, 6 crumble (A breaks into cells from an edge and falls away onto B),
// 7 pixel rise (lapis pixels climb from the foot and clear to B), 8 portal (B opens inside the halo's ring). Screen coordinates run top left to bottom right, like the images.

export const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `#version 300 es
precision highp float;

uniform sampler2D uA;
uniform sampler2D uB;
uniform sampler2D uFlow;     // film: movement between neighbouring frames, an atlas (scripts/flow.py)
uniform vec4 uTile;          // film: the tile for this pair, x, y, w, h in atlas uv
uniform float uFlowMax;      // film: the largest movement in the atlas, image uv
uniform vec2 uRes;          // canvas size in device pixels
uniform vec4 uAspect;       // image sizes: A.w, A.h, B.w, B.h
uniform vec2 uZoom;         // zoom of A and B (1 = cover)
uniform vec4 uPan;          // zoom origins in image uv: A.xy, B.xy
uniform vec4 uShift;        // crop centre shift in image uv (phones crop the wide frames off centre): A.xy, B.xy
uniform int uMode;
uniform float uT;           // transition amount for the modes that use it
uniform float uDither;      // arrival: 1 coarse lapis pixels, 0 sharp
uniform float uPixelSize;   // largest pixel block, device pixels
uniform vec3 uLapis;
uniform vec2 uFloodOrigin;  // screen uv
uniform float uFlood;
uniform float uDot;         // halftone strength at the flood's clearing edge
uniform float uDotSize;     // halftone cell, device pixels
uniform float uBurn;
uniform float uBurnEdge;
uniform vec3 uGlow;
uniform vec3 uFlash;        // screen uv x, y, strength (the bowl's flash in scene 2)
uniform float uPaper;
uniform float uFringe;
uniform float uTime;
uniform float uDrift;
uniform float uCell;        // crumble: cell size, device pixels
uniform vec3 uPortal;       // portal: centre (screen uv) and ring radius (screen heights)
uniform vec3 uVeil;         // bare paper behind words: edge x, strength, side
uniform vec4 uEdge;         // crumble: the edge it starts from, an ellipse in A's image uv (centre xy, radii zw)

out vec4 outColor;

const vec3 CREAM = vec3(0.957, 0.937, 0.890);
const vec3 INK = vec3(0.30, 0.22, 0.14);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int k = 0; k < 4; k++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s / 0.9375;
}

// PCG hash (O'Neill): a stable, well spread value per cell, without the banding of fract(sin())
uint pcg(uint v) {
  uint s = v * 747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
float pcg2(vec2 c) {
  uvec2 u = uvec2(ivec2(c) + 65536);
  return float(pcg(u.x + pcg(u.y))) / 4294967295.0;
}

float bayer4(vec2 cell) {
  ivec2 c = ivec2(mod(cell, 4.0));
  int i = c.x + c.y * 4;
  float m[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
  return (m[i] + 0.5) / 16.0;
}

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

// cover: the image fills the screen like CSS object-fit cover, zoomed about an origin, drifting slightly
vec2 cover(vec2 p, vec2 img, float zoom, vec2 org, vec2 shift) {
  float sa = uRes.x / uRes.y, ia = img.x / img.y;
  vec2 s = sa > ia ? vec2(1.0, ia / sa) : vec2(sa / ia, 1.0);
  vec2 q = (p - 0.5) * s + 0.5 + shift;
  float z = zoom * (1.0 + 0.022 * uDrift);
  vec2 drift = uDrift * 0.0035 * vec2(sin(uTime * 0.071), cos(uTime * 0.053));
  vec2 uv = org + (q - org) / z + drift;
  return uv;
}

// one image tap, with a thin colour split on bright gold edges
uniform vec2 uPast; // A, B: stepped back past the painting's top or foot, how deep its edge melts into plain ground; 0 off
// that ground: a wide soft average of the outermost strip, never a stretched or mirrored picture
vec3 beyond(sampler2D t, vec2 uv) {
  float e = mix(0.985, 0.015, step(uv.y, 0.5));
  vec3 c = vec3(0.0);
  for (int i = 0; i < 9; i++) c += texture(t, vec2(clamp(uv.x + (float(i) - 4.0) * 0.045, 0.01, 0.99), e)).rgb;
  return c / 9.0;
}

vec3 tap(sampler2D t, vec2 uv, float past) {
  vec3 c = texture(t, uv).rgb;
  if (uFringe > 0.0) {
    float gold = smoothstep(0.55, 0.85, c.r) * smoothstep(0.08, 0.3, c.r - c.b);
    if (gold > 0.0) {
      vec2 d = normalize(uv - 0.5 + 1e-4) * uFringe * gold / uRes.x;
      c.r = mix(c.r, texture(t, uv + d).r, 0.9);
      c.b = mix(c.b, texture(t, uv - d).b, 0.9);
    }
  }
  float rim = min(uv.y, 1.0 - uv.y);
  if (past > 0.0 && rim < past) c = mix(beyond(t, uv), c, smoothstep(0.0, past, rim));
  return c;
}

vec3 imgA(vec2 p) { return tap(uA, cover(p, uAspect.xy, uZoom.x, uPan.xy, uShift.xy), uPast.x); }
vec3 imgB(vec2 p) { return tap(uB, cover(p, uAspect.zw, uZoom.y, uPan.zw, uShift.zw), uPast.y); }

// how the painting moves here between this frame and the next, in image uv
vec2 flowAt(vec2 uv) {
  vec2 half_ = vec2(uTile.z * 0.5, uTile.w), pad = 0.75 / vec2(textureSize(uFlow, 0));
  vec2 q = uTile.xy + clamp(clamp(uv, 0.0, 1.0) * half_, pad, half_ - pad);
  vec2 v = (vec2(texture(uFlow, q).r, texture(uFlow, q + vec2(half_.x, 0.0)).r) * 255.0 - 128.0) / 127.0;
  return v * abs(v) * uFlowMax;
}

// lapis two tone ordered dither of a colour, pixel by pixel
vec3 lapisDither(vec3 c, vec2 cell) {
  float l = luma(c) + (bayer4(cell) - 0.5) * 0.55;
  vec3 light = mix(uLapis, vec3(0.78, 0.84, 0.95), 0.7);
  return l > 0.52 ? light : uLapis;
}

vec2 toTopLeft(vec2 fc) { return vec2(fc.x, uRes.y - fc.y); }

void main() {
  vec2 px = toTopLeft(gl_FragCoord.xy);
  vec2 p = px / uRes;
  float aspect = uRes.x / uRes.y;
  vec3 col;

  if (uMode == 0) {
    // arrival: blocky pixels with ordered dither that resolve into the sharp painting
    if (uDither > 0.004) {
      float bs = max(1.0, floor(uPixelSize * uDither * uDither));
      vec2 cell = floor(px / bs);
      vec2 pc = (cell + 0.5) * bs / uRes;
      vec3 c = imgA(pc);
      float lv = mix(24.0, 3.0, uDither);
      vec3 q = floor(c * lv + bayer4(cell)) / lv;
      q = mix(q, lapisDither(c, cell), 0.45 * smoothstep(0.35, 1.0, uDither));
      vec3 sharp = imgA(p);
      col = mix(sharp, q, smoothstep(0.0, 0.25, uDither));
    } else {
      col = imgA(p);
    }
  } else if (uMode == 9) {
    // film: the picture between two frames, both slid along the way things move, so nothing shows twice
    vec2 uv = cover(p, uAspect.xy, uZoom.x, uPan.xy, uShift.xy);
    vec2 f = flowAt(uv);
    col = mix(tap(uA, uv - f * uT, uPast.x), tap(uB, uv + f * (1.0 - uT), uPast.y), uT);
  } else if (uMode == 1) {
    col = mix(imgA(p), imgB(p), uT);
  } else if (uMode == 2) {
    // breakup: the frame's edges fall into lapis pixels and close again while A becomes B underneath
    float bs = max(4.0, uPixelSize * 0.5);
    vec2 cell = floor(px / bs);
    vec2 pc = (cell + 0.5) * bs / uRes;
    float edge = min(min(pc.x, 1.0 - pc.x) * aspect, min(pc.y, 1.0 - pc.y)) * 2.0;
    float h = edge + (bayer4(cell) - 0.5) * 0.18 + (hash(cell) - 0.5) * 0.08;
    float e = sin(3.14159 * uT) * 0.36;
    float mixT = smoothstep(0.35, 0.65, uT);
    if (h < e) {
      col = lapisDither(mix(imgA(pc), imgB(pc), mixT), cell);
    } else if (h < e + 0.14) {
      col = mix(imgA(pc), imgB(pc), mixT);
    } else {
      col = mix(imgA(p), imgB(p), mixT);
    }
  } else if (uMode == 3) {
    // pixel flood: lapis pixels pour out from a point over A, then clear to B through a halftone screen
    float bs = max(4.0, uPixelSize * 0.42);
    vec2 cell = floor(px / bs);
    vec2 pc = (cell + 0.5) * bs / uRes;
    vec2 o = uFloodOrigin * vec2(aspect, 1.0);
    float far = 0.0;
    far = max(far, distance(o, vec2(0.0, 0.0)));
    far = max(far, distance(o, vec2(aspect, 0.0)));
    far = max(far, distance(o, vec2(0.0, 1.0)));
    far = max(far, distance(o, vec2(aspect, 1.0)));
    float d = distance(pc * vec2(aspect, 1.0), o) / far;
    float n = (bayer4(cell) - 0.5) * 0.1 + (hash(cell) - 0.5) * 0.08;
    float cover1 = clamp(uFlood * 1.75, 0.0, 1.0) * 1.15;
    float clear1 = clamp((uFlood - 0.45) * 1.9, 0.0, 1.0) * 1.3;
    float dd = d + n;
    if (dd < clear1 - 0.2 || (dd < clear1 && uFlood > 0.999)) {
      col = imgB(p);
    } else if (dd < clear1) {
      // the clearing edge: a lapis dot screen thins out over the sky
      float k = (clear1 - dd) / 0.2;
      vec2 hc = floor(px / uDotSize);
      vec2 f = fract(px / uDotSize) - 0.5;
      float r = (1.0 - k) * 0.62 * uDot;
      col = length(f) < r ? uLapis : imgB(p);
    } else if (dd < cover1) {
      col = mix(uLapis, uLapis * 0.82, step(0.5, bayer4(cell)) * step(0.5, hash(cell + 3.1)));
    } else if (dd < cover1 + 0.07) {
      col = mix(imgA(pc), uLapis, 0.35);
    } else {
      col = imgA(p);
    }
  } else if (uMode == 4) {
    // noise burn: B eats through A along a noisy edge with a gold glow; A blooms toward warm white first
    float n = fbm(p * vec2(aspect, 1.0) * 2.4 + 3.7);
    float thr = uBurn * 1.35 - 0.2;
    vec3 a = mix(imgA(p), vec3(1.0, 0.97, 0.9), smoothstep(0.0, 0.7, uBurn) * 0.55);
    vec3 b = imgB(p);
    float w = max(uBurnEdge, 0.001);
    float k = clamp((n - thr) / w, 0.0, 1.0);
    float glow = (1.0 - abs(k * 2.0 - 1.0)) * step(0.0, n - thr) * step(n - thr, w);
    col = mix(b, a, k) + uGlow * glow * 0.9;
  } else if (uMode == 6) {
    // crumble: A breaks into cells, the cells nearest the edge first. A cell that has gone shrinks and slides
    // down inside its own square (never past it), darkens through a Bayer dither into lapis, and glows gold
    // just after it lets go. Where a cell has gone, B shows. At uT 0 every cell is whole (A exactly), at 1 none.
    float bs = max(6.0, uCell);
    vec2 cell = floor(px / bs);
    vec2 l = px / bs - cell;
    vec2 pc = (cell + 0.5) * bs / uRes;
    vec2 ua = cover(pc, uAspect.xy, uZoom.x, uPan.xy, uShift.xy);
    float ed = abs(length((ua - uEdge.xy) / uEdge.zw) - 1.0);
    float span = 0.3;
    float d = (1.0 - span) * clamp(mix(pcg2(cell), smoothstep(0.0, 0.85, ed), 0.62), 0.0, 1.0);
    float k = clamp((uT - d) / span, 0.0, 1.0);
    if (k <= 0.0) {
      col = imgA(p);
    } else if (k >= 1.0) {
      col = imgB(p);
    } else {
      float s = 1.0 - smoothstep(0.0, 0.82, k);
      vec2 c = vec2(0.5, 0.5 + (0.5 - 0.5 * s) * pow(k, 0.7));
      vec2 q = (l - c) / max(s, 1e-3) + 0.5;
      if (q.x >= 0.0 && q.x < 1.0 && q.y >= 0.0 && q.y < 1.0) {
        vec3 a = imgA((cell + q) * bs / uRes);
        float dk = smoothstep(0.05, 0.7, k);
        col = mix(a, lapisDither(a * (1.0 - 0.35 * dk), floor(px / max(2.0, bs * 0.25))), dk);
        col = mix(col, max(col, uGlow), (1.0 - smoothstep(0.0, 0.14, k)) * 0.55);
      } else {
        col = imgB(p);
      }
    }
  } else if (uMode == 7) {
    // pixel rise: lapis pixels climb from the foot of the parchment, loosely at first, then clear to the sky behind them
    float bs = max(4.0, uPixelSize * 0.42);
    vec2 cell = floor(px / bs);
    vec2 pc = (cell + 0.5) * bs / uRes;
    float hgt = 1.0 - pc.y;                       // 0 at the foot
    float n = pcg2(cell);
    float wave = 0.05 * sin(pc.x * 9.0 + 1.3) + 0.035 * sin(pc.x * 21.0);
    float front = uT * 1.75 - 0.2;
    float d = hgt + wave + n * 0.34;              // when the pixel fills
    float gone = hgt * 0.92 + wave + pcg2(cell + 91.0) * 0.42 + 0.34;  // when it clears
    if (front > gone) col = imgB(p);
    else if (front > d) {
      float age = clamp((front - d) / 0.28, 0.0, 1.0);
      vec3 blue = mix(uLapis, vec3(0.30, 0.50, 0.78), step(0.62, n) * 0.8);
      col = mix(blue, imgB(pc), smoothstep(0.55, 1.0, age) * 0.85);
      col = mix(max(col, uGlow), col, smoothstep(0.0, 0.10, age + step(0.12, n)));
    } else col = imgA(p);
  } else if (uMode == 8) {
    // portal: push through the halo. The next painting appears inside the ring while the ring grows past the screen
    vec2 d = (p - uPortal.xy) * vec2(aspect, 1.0);
    float r = length(d);
    float soft = 0.05 * uPortal.z + 0.01;
    float inside = 1.0 - smoothstep(uPortal.z - soft, uPortal.z, r);
    float open = smoothstep(0.12, 0.62, uT);
    // it opens from the ring inward, so the golden tag is the last thing to go
    float k = clamp(open * 2.1 - (1.0 - r / max(uPortal.z, 1e-3)) * 1.1, 0.0, 1.0);
    col = mix(imgA(p), imgB(p), inside * smoothstep(0.0, 1.0, k));
    float halo = exp(-pow((r - uPortal.z * 1.03) / (0.045 * uPortal.z), 2.0)) * open * (1.0 - smoothstep(0.8, 1.0, uT));
    vec3 bow = 0.62 + 0.38 * cos(6.2831 * ((r / uPortal.z - 1.0) * 5.0 + vec3(0.0, 0.33, 0.67)));
    col = mix(col, bow, halo * 0.45);
  } else {
    // paper draw: ink lines of B draw in on A's paper, then the colour washes in
    vec2 tx = 1.5 / uRes;
    float l = luma(imgB(p + vec2(tx.x, 0.0))) - luma(imgB(p - vec2(tx.x, 0.0)));
    float m = luma(imgB(p + vec2(0.0, tx.y))) - luma(imgB(p - vec2(0.0, tx.y)));
    float ink = smoothstep(0.06, 0.22, length(vec2(l, m)));
    float rn = fbm(p * vec2(aspect, 1.0) * 3.0 + 9.2);
    float drawn = ink * smoothstep(rn - 0.05, rn + 0.05, uT * 2.4 - 0.1);
    vec3 paper = mix(imgA(p), INK, drawn * 0.85);
    float wash = smoothstep(rn - 0.18, rn + 0.18, (uT - 0.45) * 2.2);
    col = mix(paper, imgB(p), wash);
  }

  // bare paper behind the words: the paint thins out toward the edge of the sheet with a dry brush edge
  if (uVeil.y > 0.0) {
    float x = uVeil.z < 0.0 ? p.x : 1.0 - p.x;
    float brush = (fbm(vec2(p.x * 3.0, p.y * 9.0) + 4.4) - 0.5) * 0.20;
    float w = 1.0 - smoothstep(uVeil.x * 0.62, uVeil.x, x + brush);
    col = mix(col, CREAM, w * uVeil.y);
  }

  // the bowl's flash (scene 2)
  if (uFlash.z > 0.0) {
    vec2 fd = (p - uFlash.xy) * vec2(aspect, 1.0);
    col += vec3(1.0, 0.88, 0.62) * uFlash.z * exp(-dot(fd, fd) / 0.035);
  }

  // paper grain and fibre, then slow film grain, over everything
  float fibre = vnoise(px * vec2(0.9, 0.06)) * 0.6 + vnoise(px * 0.35) * 0.4;
  col *= 1.0 - uPaper * (fibre - 0.5) * 0.06;
  float g = hash(px + 7.13) - 0.5; // fixed grain: nothing shimmers while the page is still
  col += g * 0.032 * uPaper;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
