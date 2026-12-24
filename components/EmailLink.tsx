"use client";
// Athindra's address as a tag beside his other links. The page source never holds it in one piece: the two parts from
// content/nav.ts are joined once the page runs, and until then (or with no JavaScript) nothing is shown.
import { useSyncExternalStore } from "react";
import { publicEmail } from "@/content/nav";

const still = () => () => {};
const join = (): string => (publicEmail.name && publicEmail.at ? [publicEmail.name, publicEmail.at].join("@") : "");

/** label: what the tag says instead of the address itself */
export default function EmailLink({ label }: { label?: string }) {
  const address = useSyncExternalStore(still, join, () => "");
  if (!address) return null;
  return <li><a href={`mailto:${address}`} className="label">{label ?? address}</a></li>;
}
