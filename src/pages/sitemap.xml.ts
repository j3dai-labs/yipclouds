import type { APIRoute } from "astro";
const PAGES = [{ path: "/", lastmod: "2026-12-11", priority: "1.0" }];
export const GET: APIRoute = ({ site }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
  PAGES.map((p) => `  <url><loc>${new URL(p.path, site).href}</loc><lastmod>${p.lastmod}</lastmod><priority>${p.priority}</priority><image:image><image:loc>${new URL("/images/yip-thy-diep-ta-portrait.webp", site).href}</image:loc></image:image></url>`).join("\n") +
  `\n</urlset>\n`,
  { headers: { "Content-Type": "application/xml" } },
);
