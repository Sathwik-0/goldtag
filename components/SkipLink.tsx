"use client";
// First focusable element on every page. Home jumps to the audit form, other pages to /contact.
import { usePathname } from "next/navigation";
import { site } from "@/content/copy";

export default function SkipLink() {
  const onHome = usePathname() === "/";
  return (
    <a href={onHome ? "#audit" : "/contact"} className="skip-link label">
      {site.skipLink}
    </a>
  );
}
