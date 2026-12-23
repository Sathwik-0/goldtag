import Landing from "@/components/odd/Landing";
import { oddMeta, oddView } from "./meta";

export const metadata = oddMeta;
export const viewport = oddView("found");

export default function Oddbone() {
  return <Landing ad="found" />;
}
