"use client";
// Listens for the small Pet wall button (and a shared link) on every page. The wall itself loads only when it is opened.
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { go, listen, read } from "./route";

const Room = dynamic(() => import("./Room"), { ssr: false });

export default function Wall() {
  const at = useSyncExternalStore(listen, read, () => "closed" as const);
  const off = usePathname()?.startsWith("/oddbone");
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !(e.target as Element | null)?.closest?.('a[href="#wall"]')) return;
      e.preventDefault();
      go("wall");
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return at === "closed" || off ? null : <Room at={at} />;
}
