import { getCollection, getEntry } from "astro:content";
export const SITE = "https://yipclouds.com";
type Ordered = "ventures" | "career" | "writings" | "press" | "media" | "awards" | "organisations";
export const sorted = async <T extends Ordered>(c: T) =>
  (await getCollection(c)).map((e: any) => e.data).sort((a: any, b: any) => a.order - b.order);
export const profile = async () => (await getEntry("profile", "yip"))!.data;
export const logos = async (list: "featured" | "partners") =>
  (await sorted("organisations")).filter((o: any) => o.list === list && o.public !== false);
