// Post-build checks: required files, no long dashes in visible output, J3D.AI spelling,
// no VAY Score, every redirect lands on a built page, every local asset exists.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const DIST = "dist", fail = [];
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml", "llms.txt", "favicon.ico", "favicon.svg", "og/yipclouds.jpg", "site.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "admin/index.html", "admin/config.yml"])
  if (!existsSync(join(DIST, f))) fail.push(`missing ${f}`);
const texts = walk(DIST).filter((f) => /\.(html|txt|xml)$/.test(f));
for (const f of texts) {
  const s = readFileSync(f, "utf8");
  if (/[–—]/.test(s)) fail.push(`long dash in ${f}`);
  if (/\bJ3D\.ai\b|\bJ3D AI\b|\bJ3DAI\b/.test(s.replace(/https?:\/\/[^\s"')]+/g, ""))) fail.push(`J3D.AI spelling in ${f}`);
  if (/VAY/i.test(s)) fail.push(`VAY Score mention in ${f}`);
  if (f.endsWith(".html")) for (const m of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    let p = m[1]; if (p.startsWith("//")) continue;
    const target = p.endsWith("/") ? join(DIST, p, "index.html") : join(DIST, p);
    if (!existsSync(target)) fail.push(`broken local link ${p} in ${f}`);
  }
}
const vc = JSON.parse(readFileSync("vercel.json", "utf8"));
for (const r of vc.redirects) {
  if (r.destination.startsWith("http")) continue;
  const p = r.destination.split("#")[0];
  const t = p.endsWith("/") ? join(DIST, p, "index.html") : join(DIST, p);
  if (!existsSync(t)) fail.push(`redirect ${r.source} -> ${r.destination} has no target`);
}
const home = readFileSync(join(DIST, "index.html"), "utf8");
for (const re of [/property="og:image" content="https:\/\/yipclouds\.com\/og\/yipclouds\.jpg"/, /name="twitter:card" content="summary_large_image"/, /rel="manifest"/, /rel="apple-touch-icon"/, /name="theme-color"/])
  if (!re.test(home)) fail.push(`home page missing ${re}`);
if (/Munich · Tallinn|Bases</.test(home)) fail.push("bases still shown");
if (/tel:|\+49|\+372/.test(home)) fail.push("phone number on page");
// Analytics only through the consent banner: Consent Mode default "denied" comes first,
// and Google's script is never in the page itself (it is added only after Accept).
if (/<script[^>]+src="https:\/\/www\.googletagmanager\.com/.test(home) || /plausible/.test(home)) fail.push("analytics script loads without consent");
const cd = home.indexOf('gtag("consent", "default"'), gt = home.indexOf("googletagmanager");
if (cd < 0 || (gt >= 0 && gt < cd)) fail.push("Consent Mode default denied is not set before analytics");
if (fail.length) { console.error(fail.join("\n")); process.exit(1); }
console.log(`checks passed: ${texts.length} text files, ${vc.redirects.length} redirects`);
