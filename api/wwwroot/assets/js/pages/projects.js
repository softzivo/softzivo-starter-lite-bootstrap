import { base, getJson } from "../lib/api.js";
import { readPage } from "../lib/format.js";
import { fill, html } from "../lib/html.js";
import { startPage } from "../lib/page.js";
import { avatar, dueDate, pageLinks, progress, statusLabel } from "../lib/parts.js";
import { onProjectSaved, setProjectForm } from "../lib/project-form.js";

const element = (id) => document.getElementById(id);
const filters = [...document.querySelectorAll("#filters a")];

// The address holds the search, so it can be shared and the back button works.
const address = new URLSearchParams(location.search);
const page = readPage(address.get("page"));
const status = filters.find((link) => link.dataset.status === address.get("status"))?.dataset.status ?? "";
const search = (address.get("search") ?? "").slice(0, 120);
const query = { ...(status && { status }), ...(search && { search }) };

for (const link of filters) {
  const to = link.dataset.status;
  link.search = new URLSearchParams({ ...(to && { status: to }), ...(search && { search }) });
  if (to === status) link.setAttribute("aria-current", "true");
}
const find = element("search-form");
// Also after the back button, which would bring back what was typed last.
addEventListener("pageshow", () => (find.elements.search.value = search));
find.elements.status.value = status;
find.elements.status.disabled = !status;

const projectRow = (p) => html`
  <li class="project-row">
    <div>
      <a class="stretched-link fs-5 fw-semibold text-break" href="${base}app/projects/${p.id}">${p.name}</a>
      ${p.lead && html`<p class="d-flex align-items-center gap-2 small text-body-secondary mt-1 mb-0">${avatar(p.lead, "sm")} ${p.lead}</p>`}
    </div>
    <span class="project-row-status">${statusLabel(p.status)}</span>
    ${progress(p.tasksDone, p.tasks)}
    <span class="text-end small">${dueDate(p)}</span>
  </li>
`;

startPage({
  read: () => Promise.all([getJson(`/projects?${new URLSearchParams({ ...query, page })}`), getJson("/team")]),
  draw([projects, team]) {
    // The last project on the last page was deleted, or the address was typed.
    if (projects.page > projects.pages) {
      location.replace(`?${new URLSearchParams({ ...query, page: projects.pages })}`);
      return;
    }
    setProjectForm(team);
    const none = element("no-projects");
    none.hidden = projects.total > 0;
    none.textContent =
      search || status
        ? "No project matches. Try another word or status."
        : "Your projects will be listed here. Add the first one above.";
    fill(element("projects"), projects.items.map(projectRow));
    fill(element("pages"), pageLinks(page, projects.pages, query));
  },
});

onProjectSaved((project) => location.assign(`${base}app/projects/${project.id}`));
