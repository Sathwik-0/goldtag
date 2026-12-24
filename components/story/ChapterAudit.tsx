// The audit button again, same words as the top bar, under the last words of chapters I to IV.
import { topBar } from "@/content/copy";

export default function ChapterAudit() {
  return <a href="#audit" className="btn chapter-audit">{topBar.auditLong}</a>;
}
