// npm run check:copy
// Fails on any em dash, en dash or spaced hyphen in site copy (content/, app/, components/),
// and on any [TODO] that reached the production HTML in .next (run after npm run build).
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const roots = ["content", "app", "components"];
const exts = new Set([".ts", ".tsx", ".mdx", ".md", ".json"]);
const problems = [];

function walk(dir, fn) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, fn);
    else fn(p);
  }
}

for (const root of roots) {
  walk(root, (file) => {
    if (!exts.has(extname(file))) return;
    readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      const code = line.trim();
      if (code.startsWith("//") || code.startsWith("/*") || code.startsWith("*")) return;
      if (/[\u2014\u2013]/.test(line)) problems.push(`${file}:${i + 1} em or en dash: ${code}`);
      // spaced hyphen inside a string or JSX text, e.g. "word - word"
      const strings = line.match(/(["'`])(?:(?!\1).)*\1|>[^<{}]+</g) ?? [];
      for (const s of strings) {
        if (/\S - \S/.test(s)) problems.push(`${file}:${i + 1} spaced hyphen: ${s}`);
      }
    });
  });
}

const built = ".next/server/app";
walk(built, (file) => {
  if (!file.endsWith(".html")) return;
  if (readFileSync(file, "utf8").includes("[TODO")) problems.push(`${file}: [TODO] in production HTML`);
});

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\ncheck:copy failed with ${problems.length} problem(s).`);
  process.exit(1);
}
console.log("check:copy passed.");
