import type { MetadataRoute } from "next";
import { liveMain, liveQuiet } from "@/content/nav";
import { projects } from "@/content/work";

const base = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...liveMain.map((n) => n.href), ...liveQuiet.map((n) => n.href), ...projects.map((p) => `/work/${p.id}`)].map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
  }));
}
