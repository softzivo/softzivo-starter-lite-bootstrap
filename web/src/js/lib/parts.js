/** Small pieces that several pages draw. The build uses them too, for the landing page. */
import { formatDate, formatShortDate, fromNow } from "./format.js";
import { html } from "./html.js";

const people = ["#7a2467", "#1f6a5c", "#8a4b12", "#3d4f9e", "#a03a3a"];

/** Initials on a color that belongs to the name. */
export function avatar(name, size = "") {
  const initials = name.split(/\s+/).map((word) => word[0] ?? "");
  const sum = [...name].reduce((total, sign) => (total * 31 + sign.charCodeAt(0)) % 997, 0);
  return html`<span
    class="avatar ${size && `avatar-${size}`}"
    style="background-color: ${people[sum % people.length]}"
    aria-hidden="true"
    >${initials.join("").slice(0, 2).toUpperCase()}</span
  >`;
}

const statuses = {
  planned: { label: "Planned", tone: "warning" },
  active: { label: "Active", tone: "primary" },
  done: { label: "Finished", tone: "success" },
};

export function statusLabel(status) {
  const { label, tone } = statuses[status];
  return html`<span class="badge bg-${tone}-subtle text-${tone}-emphasis">${label}</span>`;
}

export const progress = (done, total) => html`
  <span class="d-flex align-items-center gap-3">
    <span class="progress flex-grow-1" aria-hidden="true">
      <span class="progress-bar" style="width: ${total ? (done / total) * 100 : 0}%"></span>
    </span>
    <span class="small text-nowrap text-body-secondary number">${total ? `${done} of ${total}` : "No tasks"}</span>
  </span>
`;

export function dueDate(project) {
  if (!project.dueOn) return html`<span class="text-body-secondary">No date</span>`;
  const late = project.status !== "done" && project.dueOn < new Date().toISOString().slice(0, 10);
  return late
    ? html`<span class="fw-semibold text-danger">Was due ${formatShortDate(project.dueOn)}</span>`
    : html`<span class="text-body-secondary">Due ${formatShortDate(project.dueOn)}</span>`;
}

const events = {
  teamCreated: { before: "started" },
  teamRenamed: { before: "renamed the team to" },
  memberInvited: { before: "invited" },
  memberJoined: { before: "joined the team" },
  memberRemoved: { before: "removed", after: "from the team" },
  roleChanged: { before: "changed the role of" },
  projectCreated: { before: "added the project" },
  projectFinished: { before: "finished the project" },
  projectDeleted: { before: "deleted the project" },
  taskFinished: { before: "ticked off" },
};

export function activityRow({ actor, kind, subject, at }) {
  const { before, after } = events[kind];
  return html`
    <li class="d-flex gap-3">
      ${avatar(actor, "sm")}
      <p class="flex-fill lh-sm text-break mb-0">
        <span class="fw-semibold">${actor}</span> ${before}
        ${/* Whoever joined is already named. */ kind !== "memberJoined" && html`<span class="fw-semibold">${subject}</span>`}
        ${after}
        <time class="d-block small text-body-secondary" datetime="${at}" title="${formatDate(at)}">${fromNow(at)}</time>
      </p>
    </li>
  `;
}

/** A button that asks before it does something that can't be undone. `id` names what to delete. */
export const askFirst = (label, about, yes, id) => html`
  <span data-ask>
    <button class="btn btn-link" type="button" aria-label="${label} ${about}">${label}</button>
    <span class="d-flex" hidden>
      <button class="btn btn-link text-danger" type="button" value="${id}" data-yes>${yes}</button>
      <button class="btn btn-link" type="button" data-keep>Keep</button>
    </span>
  </span>
`;

/** Links to the page before and after. `query` is what else must stay in the address. */
export function pageLinks(page, pages, query = {}) {
  if (pages < 2) return "";
  const link = (to, label) =>
    to < 1 || to > pages
      ? html`<span></span>`
      : html`<a href="?${new URLSearchParams({ ...query, page: to })}">${label}</a>`;
  return html`
    <nav class="page-links" aria-label="Pages">
      ${link(page - 1, "Newer")}
      <span class="text-body-secondary">Page ${page} of ${pages}</span>
      ${link(page + 1, "Older")}
    </nav>
  `;
}
