// Preview builds only: load the site's real content files into the editor's
// in-browser test backend, so the review editor shows exactly what the site shows.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

if (process.env.PUBLIC_PREVIEW !== "1") process.exit(0);
const tree = {};
const add = (path, content) => {
  const parts = path.split("/");
  let node = tree;
  for (const p of parts.slice(0, -1)) node = node[p] ??= {};
  node[parts.at(-1)] = { content };
};
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
// The editor lists files in reverse insertion order: insert by "order", highest first,
// so lists open in the same order as the site.
const files = walk("src/content").filter((f) => f.endsWith(".json")).map((f) => ({ f, c: readFileSync(f, "utf8") }));
const ord = (x) => { try { return JSON.parse(x.c).order ?? 0; } catch { return 0; } };
files.sort((a, b) => ord(b) - ord(a));
for (const { f, c } of files) add(f.split("\\").join("/"), c);
// The test backend lists a folder by its full path as one key, and reads a file by
// walking the nested tree, so give each content folder both shapes (same object).
const aliases = Object.keys(tree.src.content).map((k) => `t[${JSON.stringify("src/content/" + k)}]=t.src.content[${JSON.stringify(k)}];`).join("");
writeFileSync("dist/admin/repo-files.js", `window.repoFiles=(function(){var t=${JSON.stringify(tree)};${aliases}return t;})();\n`);
console.log("editor seeded with", walk("src/content").length, "content files");
