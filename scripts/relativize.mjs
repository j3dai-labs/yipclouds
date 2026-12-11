// Preview builds only (PUBLIC_PREVIEW=1): rewrite root links ("/hoc/") to relative
// file links ("../hoc/index.html") so the site works when opened from any folder,
// such as the private review page. The live build on j3d.ai keeps clean URLs.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, dirname, posix } from "node:path";

if (process.env.PUBLIC_PREVIEW !== "1") process.exit(0);
const DIST = "dist";
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

for (const file of walk(DIST).filter((f) => f.endsWith(".html"))) {
  const fromDir = dirname(relative(DIST, file));
  const rel = (url) => {
    const [pathAndQuery, hash = ""] = url.split("#");
    let target = pathAndQuery;
    if (target === "" ) return url;
    if (target.endsWith("/")) target += "index.html";
    let r = posix.relative(fromDir === "." ? "" : fromDir.split("\\").join("/"), target.slice(1));
    if (r === "") r = "index.html";
    return r + (hash ? "#" + hash : "");
  };
  let html = readFileSync(file, "utf8");
  html = html.replace(/(href|src)="(\/(?!\/)[^"]*)"/g, (_, attr, url) => `${attr}="${rel(url)}"`);
  // srcset lists several candidates ("a.webp 900w, b.webp 2400w"): rewrite each.
  html = html.replace(/(srcset|imagesrcset)="([^"]*)"/g, (_, attr, list) =>
    `${attr}="${list.split(",").map((c) => c.trim().replace(/^\/(?!\/)\S*/, (u) => rel(u))).join(", ")}"`);
  html = html.replace(/url\((["']?)(\/(?!\/)[^"')]*)\1\)/g, (_, q, url) => `url(${q}${rel(url)}${q})`);
  writeFileSync(file, html);
}
console.log("relative links written");
