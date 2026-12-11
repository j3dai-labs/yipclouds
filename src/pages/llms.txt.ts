import type { APIRoute } from "astro";
import { sorted, profile, logos } from "../lib";

export const GET: APIRoute = async ({ site }) => {
  const p = await profile();
  const ventures = await sorted("ventures");
  const career = await sorted("career");
  const writings = await sorted("writings");
  const awards = await sorted("awards");
  const press = await sorted("press");
  const media = await sorted("media");
  const partners = await logos("partners");
  const u = (path: string) => new URL(path, site).href;
  const lines = [
    `# ${p.name}`,
    "",
    `> ${p.name} (also written ${p.alternateNames.slice(0, 2).join(", ")}) is Co-founder and CEO of J3D.AI and co-founder of House of Collaboration, the invitation-only convening in Davos. Former McKinsey & Company consultant and Rocket Internet operator, INSEAD MBA, founder of DLT Talents, contributing author to the WEF Crypto Sustainability Coalition, TEDx MIT speaker and Guinness World Record holder (Project 195). Purpose: ${p.purpose.toLowerCase()}`,
    "",
    "## Key facts",
    `- Role: ${p.roleLine}`,
    ...p.credentials.map((c) => `- ${c}`),
    `- Corridor focus: ${p.corridors}`,
    `- Focus areas: ${p.focus.join("; ")}`,
    `- Contact: ${p.email} (House of Collaboration: davos@j3d.ai, press: press@j3d.ai)`,
    `- LinkedIn: ${p.linkedin}`,
    "",
    "## Current work",
    ...ventures.map((v) => `- ${v.name} ${v.suffix} (${v.role}): ${v.text}${v.points.length ? ` Services: ${v.points.join(", ")}.` : ""}${v.stats.length ? ` ${v.stats.map((s) => `${s.value} ${s.label}`).join("; ")}.` : ""} ${v.url}`),
    "",
    "## Career, education and training",
    ...career.map((c) => `- ${c.title}, ${c.org}: ${c.detail}`),
    "",
    "## Writings",
    ...writings.map((w) => `- ${w.title}${w.year ? ` (${w.year})` : ""}, ${w.kind}: ${w.text}${w.url ? ` ${w.url}` : ""}`),
    "",
    "## Awards",
    ...awards.map((a) => `- ${a.title} (${a.meta}): ${a.text}`),
    "",
    "## Press",
    ...press.map((x) => `- [${x.outlet}: ${x.title}](${x.url})`),
    "",
    "## Talks and interviews",
    ...media.map((m) => `- [${m.kind}: ${m.title}](${m.url})`),
    "",
    "## Partners and clients",
    `- ${partners.map((o) => o.name).join("; ")}`,
    "",
    "## Related",
    `- [Profile page](${u("/")})`,
    "- [J3D.AI](https://j3d.ai/)",
    "- [House of Collaboration, Davos 2027](https://j3d.ai/hoc/)",
    "- [J3D.AI llms.txt](https://j3d.ai/llms.txt)",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
