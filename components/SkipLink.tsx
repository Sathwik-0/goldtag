"use client";
// First focusable element on every page. Home jumps to the audit form, other pages past the bar to their own words.
import { usePathname } from "next/navigation";
import { site } from "@/content/copy";

export default function SkipLink() {
  const path = usePathname();
  const onHome = path === "/";
  if (path?.startsWith("/oddbone")) return null; // the concept page brings its own
  return (
    <a href={onHome ? "#audit" : "#main"} className="skip-link label">
      {onHome ? site.skipLink : site.skipToMain}
    </a>
  );
}
