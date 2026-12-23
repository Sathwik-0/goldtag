"use client";
// First focusable element on every page. Home jumps to the audit form, other pages to /contact.
import { usePathname } from "next/navigation";
import { site } from "@/content/copy";

export default function SkipLink() {
  const path = usePathname();
  const onHome = path === "/";
  if (path?.startsWith("/oddbone")) return null; // the concept page brings its own
  return (
    <a href={onHome ? "#audit" : path === "/contact" ? "#form" : "/contact"} className="skip-link label">
      {site.skipLink}
    </a>
  );
}
