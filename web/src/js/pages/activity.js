import { getJson } from "../lib/api.js";
import { readPage } from "../lib/format.js";
import { fill } from "../lib/html.js";
import { startPage } from "../lib/page.js";
import { activityRow, pageLinks } from "../lib/parts.js";

const page = readPage(new URLSearchParams(location.search).get("page"));

startPage({
  read: () => getJson(`/activity?page=${page}`),
  draw(activity) {
    if (activity.page > activity.pages) {
      location.replace(`?page=${activity.pages}`);
      return;
    }
    fill(document.getElementById("activity"), activity.items.map(activityRow));
    fill(document.getElementById("pages"), pageLinks(page, activity.pages));
  },
});
