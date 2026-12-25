import { base, getJson } from "../lib/api.js";
import { formatShortDate } from "../lib/format.js";
import { fill, html } from "../lib/html.js";
import { change, startPage } from "../lib/page.js";
import { activityRow, dueDate, progress } from "../lib/parts.js";
import { onProjectSaved, setProjectForm } from "../lib/project-form.js";

const element = (id) => document.getElementById(id);

const openTasks = ({ openTasks, overdue }) => html`
  ${openTasks} open ${openTasks === 1 ? "task" : "tasks"}
  ${overdue > 0 && html`and <span class="fw-semibold text-danger">${overdue} late</span> ${overdue === 1 ? "project" : "projects"}`}
`;

/** Finished tasks per week, oldest on the left. */
function weekBar({ from, finished }, i, weeks) {
  const most = Math.max(1, ...weeks.map((week) => week.finished));
  return html`
    <li>
      <span class="week-bar">
        <span class="fw-semibold number">${finished} <span class="visually-hidden">finished in the week of</span></span>
        <span
          class="${i === weeks.length - 1 && "now"}"
          style="height: ${Math.max(2, (finished / most) * 72)}%"
          aria-hidden="true"
        ></span>
      </span>
      <span class="week-date">${formatShortDate(from)}</span>
    </li>
  `;
}

const nextProject = (p) => html`
  <li class="date-row">
    <a class="stretched-link fw-semibold text-break" href="${base}app/projects/${p.id}">${p.name}</a>
    <span class="date-row-progress">${progress(p.tasksDone, p.tasks)}</span>
    <span class="text-end small">${dueDate(p)}</span>
  </li>
`;

startPage({
  read: () => Promise.all([getJson("/overview"), getJson("/activity?size=5"), getJson("/team")]),
  draw([overview, activity, team], user) {
    const first = user.name.split(" ")[0];
    const isEmpty = overview.active + overview.planned + overview.done === 0;
    element("welcome").hidden = !isEmpty;
    element("summary").hidden = isEmpty;
    element("welcome-title").textContent = `Welcome, ${first}`;
    element("add-samples").hidden = user.role !== "owner";
    setProjectForm(team);

    element("hello-title").textContent = `Hello, ${first}`;
    fill(element("open-tasks"), openTasks(overview));
    for (const status of ["active", "planned", "done"]) element(`count-${status}`).textContent = overview[status];
    const finished = overview.weeks.reduce((sum, week) => sum + week.finished, 0);
    element("weeks-title").textContent = `${finished} tasks finished in 8 weeks`;
    fill(element("weeks"), overview.weeks.map(weekBar));
    element("no-dates").hidden = overview.next.length > 0;
    fill(element("next-dates"), overview.next.map(nextProject));
    fill(element("latest"), activity.items.map(activityRow));
  },
});

onProjectSaved((project) => location.assign(`${base}app/projects/${project.id}`));
element("add-samples").addEventListener("click", () => change(element("samples-message"), "POST", "/overview/samples"));
