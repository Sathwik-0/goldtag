import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// a short hash of every painting, frame and loop in public/, put on their URLs (lib/story/asset.ts)
function assetVersion() {
  const h = createHash("sha1");
  for (const dir of ["films", "stills", "hero", "oddbone"]) {
    const root = join(process.cwd(), "public", dir);
    for (const f of (readdirSync(root, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).sort()) {
      h.update(f.slice(root.length)).update(readFileSync(f));
    }
  }
  return h.digest("hex").slice(0, 10);
}

// The live site must not go out with a form that cannot send. Only production builds are checked.
function checkProductionKeys() {
  if (process.env.VERCEL_ENV !== "production") return;
  const missing = ["SITE_EMAIL", "NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"].filter((k) => !process.env[k]?.trim());
  if (!process.env.FORMSPREE_FORM_ID?.trim() && !process.env.RESEND_API_KEY?.trim()) missing.push("FORMSPREE_FORM_ID (or RESEND_API_KEY)");
  if (missing.length) throw new Error(`Production build stopped: the audit form needs these variables in Vercel: ${missing.join(", ")}`);
}
checkProductionKeys();

// Every frame list must match the frames on disk, or a scene would play with holes in it.
function checkFrames() {
  const root = join(process.cwd(), "public/films");
  for (const id of readdirSync(root).filter((f) => /^s\d+$/.test(f))) {
    const { tiers } = JSON.parse(readFileSync(join(root, id, "manifest.json"), "utf8")) as { tiers: Record<string, { count: number; flow?: number }> };
    for (const [tier, { count, flow }] of Object.entries(tiers)) {
      let n = 0;
      try { n = readdirSync(join(root, id, tier)).length; } catch {}
      if (n !== count) throw new Error(`Build stopped: ${id}/${tier} lists ${count} frames but has ${n}. Run npm run frames -- ${id}${tier === "port" ? " port" : ""}`);
      // the movement map is made from the frames, so new frames need a new map (cutting frames clears the number)
      if (!flow || !existsSync(join(root, id, `flow_${tier}.webp`))) throw new Error(`Build stopped: ${id}/${tier} has no movement map. Run npm run flow -- ${id}${tier === "port" ? " port" : ""}`);
    }
  }
}
checkFrames();

const immutable = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_ASSET_V: assetVersion() },
  cacheComponents: true,
  partialPrefetching: true,
  // reference screenshots (method only) never ship
  outputFileTracingExcludes: { "*": ["reference/**", "art/**", "review/**"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/films/:path*", headers: immutable },
      { source: "/films/:film/manifest.json", headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] },
      { source: "/stills/:path*", headers: immutable },
      { source: "/hero/:path*", headers: immutable },
      { source: "/oddbone/:file(.+\\.webp)", headers: immutable },
    ];
  },
};

export default nextConfig;
