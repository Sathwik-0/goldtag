// Server side config. Values live in Vercel, never in the repo.
export const isProd = process.env.NODE_ENV === "production";

/** SITE_EMAIL, or undefined when not set (lines that need it are dropped). */
export function siteEmail(): string | undefined {
  const v = process.env.SITE_EMAIL?.trim();
  return v ? v : undefined;
}
