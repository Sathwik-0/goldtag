import { isProd } from "@/lib/env";

/** A block Sathwik has not written yet: visible marker in development, nothing in production. */
export default function Todo({ what, as: Tag = "p" }: { what: string; as?: "p" | "span" | "div" }) {
  if (isProd) return null;
  return <Tag className="todo">[TODO: {what}]</Tag>;
}
