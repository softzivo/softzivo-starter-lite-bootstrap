/**
 * Turns src/ into finished pages in ../api/wwwroot, where the .NET app serves them.
 *
 *   src/pages/login.njk              becomes  wwwroot/login.html
 *   src/pages/app/projects/[id].njk  becomes  wwwroot/app/projects/[id].html, one page for every project
 *   src/css, src/js, src/public      are copied
 */
import { cp, glob, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import nunjucks from "nunjucks";
import * as prettier from "prettier";
import * as content from "./src/content.mjs";
import { icon } from "./src/icon.mjs";
import * as parts from "./src/js/lib/parts.js";

/** Where the site lives: "/" for its own domain, or a folder such as "/tracker/". */
const base = process.env.BASE_PATH ?? "/";
const out = "../api/wwwroot";

const env = new nunjucks.Environment(new nunjucks.FileSystemLoader("src"), {
  autoescape: true,
  throwOnUndefined: true,
  trimBlocks: true,
  lstripBlocks: true,
});
for (const [name, value] of Object.entries({ ...content, base, icon })) env.addGlobal(name, value);
// The avatar, status and progress bar are drawn by the same code here and in the browser.
for (const [name, draw] of Object.entries(parts)) {
  env.addGlobal(name, (...values) => new nunjucks.runtime.SafeString(String(draw(...values))));
}

await rm(out, { recursive: true, force: true });

let count = 0;
for await (const found of glob("**/*.njk", { cwd: "src/pages" })) {
  const name = found.replaceAll("\\", "/");
  const file = path.join(out, name.replace(".njk", ".html"));
  const html = env
    .render(`pages/${name}`, { page: name.replace(".njk", "") })
    .replaceAll(' class=""', "")
    .replace(/\n\s*\n/g, "\n");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, await prettier.format(html, { parser: "html", printWidth: 120 }));
  count++;
}

const npm = "node_modules";
const font = "@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk";
await cp("src/public", out, { recursive: true });
await cp("src/css", `${out}/assets/css`, { recursive: true });
await cp("src/js", `${out}/assets/js`, { recursive: true });
for (const set of ["latin", "latin-ext"]) {
  await cp(`${npm}/${font}-${set}-wght-normal.woff2`, `${out}/assets/fonts/schibsted-grotesk-${set}.woff2`);
}
for (const file of ["css/bootstrap.min.css", "js/bootstrap.bundle.min.js"]) {
  // The files point to source maps that are not part of the package.
  const text = await readFile(`${npm}/bootstrap/dist/${file}`, "utf8");
  await writeFile(`${out}/assets/${file}`, text.replace(/\n\/[*/]# sourceMappingURL=.*$/s, "\n"));
}

console.log(`${count} pages in api/wwwroot`);
