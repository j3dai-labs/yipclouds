import type { APIRoute } from "astro";

// Search engines and AI assistants are welcome everywhere on this site.
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot", "Meta-ExternalAgent", "MistralAI-User"];

export const GET: APIRoute = ({ site }) => new Response(
  [
    "User-agent: *", "Allow: /", "",
    ...AI.flatMap((bot) => [`User-agent: ${bot}`, "Allow: /", ""]),
    `Sitemap: ${new URL("/sitemap.xml", site).href}`,
    `# AI summary: ${new URL("/llms.txt", site).href}`,
  ].join("\n"),
  { headers: { "Content-Type": "text/plain" } },
);
