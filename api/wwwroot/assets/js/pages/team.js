import { getJson } from "../lib/api.js";
import { handleForm, showMessage } from "../lib/form.js";
import { fromNow } from "../lib/format.js";
import { fill, html } from "../lib/html.js";
import { change, onClick, reload, startPage } from "../lib/page.js";
import { askFirst, avatar } from "../lib/parts.js";

const element = (id) => document.getElementById(id);
const roles = { member: "Member", owner: "Owner" };

/** What an owner can do with one member. */
const memberActions = (m) => html`
  <div class="d-flex flex-column align-items-sm-end">
    <div class="d-flex align-items-center gap-1">
      <select class="form-select" id="role-${m.id}" name="${m.id}" aria-label="Role of ${m.name}">
        ${Object.entries(roles).map(
          ([role, label]) => html`<option value="${role}" ${role === m.role && "selected"}>${label}</option>`,
        )}
      </select>
      ${askFirst("Remove", m.name, "Delete account", m.id)}
    </div>
    <p class="text-danger mb-0" role="alert"></p>
  </div>
`;

const memberRow = (m, user) => html`
  <li class="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3">
    <div class="d-flex align-items-center gap-3">
      ${avatar(m.name)}
      <p class="mb-0 text-break">
        <span class="fw-semibold">${m.name}</span>
        ${m.id === user.id && html`<span class="text-body-secondary">(you)</span>`}
        <span class="d-block small text-body-secondary">
          ${m.email}, ${m.projects} open ${m.projects === 1 ? "project" : "projects"}
        </span>
      </p>
    </div>
    ${
      user.role === "owner" && m.id !== user.id
        ? memberActions(m)
        : html`<span class="text-body-secondary">${roles[m.role]}</span>`
    }
  </li>
`;

const inviteRow = (invite) => html`
  <li class="d-flex align-items-center justify-content-between gap-3 py-3">
    <p class="mb-0 text-break">
      <span class="fw-semibold">${invite.email}</span>
      <span class="d-block small text-body-secondary">
        ${roles[invite.role]}, the link ends ${fromNow(invite.expiresAt)}
      </span>
    </p>
    <button class="btn btn-link" type="button" value="${invite.id}" aria-label="Cancel the invite for ${invite.email}">
      Cancel
    </button>
  </li>
`;

const nameForm = element("name-form");

startPage({
  read: () => getJson("/team"),
  draw(team, user) {
    element("team-title").textContent = team.name;
    element("team-size").textContent = `${team.members.length} ${team.members.length === 1 ? "person" : "people"}`;
    fill(
      element("members"),
      team.members.map((m) => memberRow(m, user)),
    );
    element("invites-panel").hidden = team.invites.length === 0;
    fill(element("invites"), team.invites.map(inviteRow));
    element("owner-tools").hidden = user.role !== "owner";
    if (document.activeElement !== nameForm.elements.name) nameForm.elements.name.value = team.name;
  },
});

const members = element("members");
members.addEventListener("change", async (event) => {
  const list = event.target;
  const message = list.closest("li").querySelector("[role=alert]");
  const before = [...list.options].find((option) => option.defaultSelected).value;
  // After a refusal the list goes back to the role the member still has.
  if (!(await change(message, "PUT", `/team/members/${list.name}`, { role: list.value }))) list.value = before;
});
onClick(members, "[data-yes]", (button) =>
  change(button.closest("li").querySelector("[role=alert]"), "DELETE", `/team/members/${button.value}`),
);
onClick(element("invites"), "button", (button) =>
  change(element("invites-message"), "DELETE", `/team/invites/${button.value}`),
);

const inviteForm = element("invite-form");
const invited = element("invited");
const link = element("invite-link");
handleForm(
  inviteForm,
  (values) => ["POST", "/team/invites", values],
  (invite, { email }) => {
    inviteForm.reset();
    element("invited-email").textContent = `${email} is invited.`;
    link.value = invite.link;
    element("copy-label").textContent = "Copy";
    invited.hidden = false;
    return reload();
  },
);
link.addEventListener("focus", () => link.select());
element("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(link.value);
    element("copy-label").textContent = "Copied";
  } catch {
    // The browser doesn't allow it. The link is selected, so it can be copied by hand.
    link.focus();
  }
});

handleForm(
  nameForm,
  ({ name }) => ["PUT", "/team", { name }],
  async () => {
    await reload();
    showMessage(nameForm, "Saved");
  },
);
