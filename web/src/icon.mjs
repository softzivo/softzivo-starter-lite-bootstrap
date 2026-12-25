import { readFileSync } from "node:fs";
import nunjucks from "nunjucks";

/** An icon from lucide.dev, written into the page. The name is the one on that site. */
export function icon(name, size = 20) {
  const svg = readFileSync(`node_modules/lucide-static/icons/${name}.svg`, "utf8");
  const shapes = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].trim();
  return new nunjucks.runtime.SafeString(
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${shapes}</svg>`,
  );
}
