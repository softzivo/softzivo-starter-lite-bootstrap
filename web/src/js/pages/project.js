import { base, getJson, send } from "../lib/api.js";
import { handleForm } from "../lib/form.js";
import { formatDate } from "../lib/format.js";
import { fill, html } from "../lib/html.js";
import { change, onClick, reload, startPage } from "../lib/page.js";
import { askFirst, avatar, dueDate, progress, statusLabel } from "../lib/parts.js";
import { onProjectSaved, setProjectForm } from "../lib/project-form.js";

const element = (id) => document.getElementById(id);
const id = location.pathname.split("/").at(-1);
const brand = document.title.split(" | ").at(-1);

const taskRow = (task) => html`
  <li class="d-flex align-items-center justify-content-between gap-3">
    <label class="task">
      <input
        class="form-check-input"
        type="checkbox"
        id="task-${task.id}"
        value="${task.id}"
        ${task.done && "checked"}
      />
      <span class="fs-5 text-break">${task.title}</span>
    </label>
    <button class="btn btn-icon" type="button" value="${task.id}" aria-label="Delete ${task.title}">
      <svg class="icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  </li>
`;

startPage({
  read: () => Promise.all([getJson(`/projects/${id}`), getJson("/team")]),
  draw([{ project, tasks }, team], user) {
    document.title = `${project.name} | ${brand}`;
    setProjectForm(team, project);
    element("project-name").textContent = project.name;
    element("project-note").textContent = project.note;
    element("project-note").hidden = !project.note;
    fill(element("delete"), user.role === "owner" && askFirst("Delete", project.name, "Delete for good", project.id));

    element("no-tasks").hidden = tasks.length > 0;
    fill(element("tasks"), tasks.map(taskRow));

    fill(element("project-status"), statusLabel(project.status));
    fill(element("project-progress"), progress(project.tasksDone, project.tasks));
    fill(element("project-due"), dueDate(project));
    fill(
      element("project-lead"),
      project.lead
        ? html`${avatar(project.lead, "sm")} ${project.lead}`
        : html`<span class="text-body-secondary">Nobody yet</span>`,
    );
    element("project-added").textContent = formatDate(project.createdAt);
  },
});

onProjectSaved(reload);

const form = element("task-form");
handleForm(
  form,
  ({ title }) => ["POST", `/projects/${id}/tasks`, { title, done: false }],
  () => {
    form.reset();
    return reload();
  },
);

const message = element("task-message");
onClick(element("tasks"), "input", (box, event) => {
  // The tick appears once the change is saved. By now `checked` has the new value.
  event.preventDefault();
  const title = box.nextElementSibling.textContent;
  change(message, "PUT", `/projects/${id}/tasks/${box.value}`, { title, done: box.checked });
});
onClick(element("tasks"), "button", (button) => change(message, "DELETE", `/projects/${id}/tasks/${button.value}`));

onClick(element("delete"), "[data-yes]", async (button) => {
  button.disabled = true;
  const { failure } = await send("DELETE", `/projects/${id}`);
  if (!failure) return location.replace(`${base}app/projects`);
  element("delete-message").textContent = failure.message;
  button.disabled = false;
});
