// Runs after every build.
// Review build (PUBLIC_PREVIEW=1): keeps the in-browser editor test backend.
// Live build: points the editor at the GitHub repo
// (CMS_REPO=owner/name). Without CMS_REPO the editor is left out rather than broken.
import { rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";

if (process.env.PUBLIC_PREVIEW === "1") process.exit(0);
rmSync("dist/admin/repo-files.js", { force: true });
const repo = process.env.CMS_REPO;
if (!repo) {
  rmSync("dist/admin", { recursive: true, force: true });
  console.log("live build: editor omitted (set CMS_REPO to include it)");
} else if (existsSync("dist/admin/config.yml")) {
  const cfg = readFileSync("dist/admin/config.yml", "utf8")
    .replace("backend:\n  name: test-repo", `backend:\n  name: github\n  repo: ${repo}\n  branch: main\n  base_url: ${process.env.CMS_AUTH_URL || "https://j3d.ai"}\n  auth_endpoint: api/auth`);
  writeFileSync("dist/admin/config.yml", cfg);
  const html = readFileSync("dist/admin/index.html", "utf8").replace(/<div class="demo-note"[\s\S]*?<\/div>\n/, "").replace('<script src="repo-files.js"></script>\n', "");
  writeFileSync("dist/admin/index.html", html);
  console.log("live build: editor connected to", repo);
}
