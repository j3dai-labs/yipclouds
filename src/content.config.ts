import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// One JSON file per entry, so the content editor at /admin can add, edit,
// reorder and hide items without touching code.
const dir = (d: string) => glob({ pattern: "*.json", base: `src/content/${d}` });
const ordered = { order: z.number() };
const stat = z.object({ value: z.string(), label: z.string() });
export const collections = {
  profile: defineCollection({
    loader: dir("profile"),
    schema: z.object({
      name: z.string(), alternateNames: z.array(z.string()), role: z.string(), roleLine: z.string(), purpose: z.string(), purposeLine: z.string(),
      aboutTitle: z.array(z.string()).length(3), about: z.array(z.string()), credentials: z.array(z.string()), focus: z.array(z.string()), corridors: z.string(), neuroNote: z.string(),
      gallery: z.array(z.object({ src: z.string(), alt: z.string(), caption: z.string(), position: z.string().default("50% 50%") })),
      stages: z.array(z.string()), mediaStats: z.array(stat),
      email: z.string(), linkedin: z.string().url(), calendly: z.string().url(), openTo: z.array(z.string()),
    }),
  }),
  ventures: defineCollection({ loader: dir("ventures"), schema: z.object({ ...ordered, name: z.string(), suffix: z.string(), role: z.string(), url: z.string(), linkLabel: z.string(), text: z.string(), points: z.array(z.string()).default([]), stats: z.array(stat).default([]) }) }),
  career: defineCollection({ loader: dir("career"), schema: z.object({ ...ordered, kind: z.enum(["career", "education", "training"]), title: z.string(), detail: z.string(), org: z.string() }) }),
  writings: defineCollection({ loader: dir("writings"), schema: z.object({ ...ordered, kind: z.string(), year: z.string(), title: z.string(), text: z.string(), url: z.string(), cta: z.string() }) }),
  press: defineCollection({ loader: dir("press"), schema: z.object({ ...ordered, outlet: z.string(), meta: z.string(), title: z.string(), url: z.string().url(), cta: z.string() }) }),
  media: defineCollection({ loader: dir("media"), schema: z.object({ ...ordered, kind: z.string(), title: z.string(), url: z.string().url(), cta: z.string() }) }),
  awards: defineCollection({ loader: dir("awards"), schema: z.object({ ...ordered, title: z.string(), text: z.string(), meta: z.string() }) }),
  organisations: defineCollection({ loader: dir("organisations"), schema: z.object({ ...ordered, name: z.string(), list: z.enum(["featured", "partners"]), logo: z.string(), public: z.boolean().default(true) }) }),
};
