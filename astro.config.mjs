import { defineConfig } from "astro/config";

// Static output: every page is finished HTML before anyone visits.
export default defineConfig({
  site: "https://yipclouds.com",
  trailingSlash: "always",
  output: "static",
  build: { inlineStylesheets: "always" },
});
