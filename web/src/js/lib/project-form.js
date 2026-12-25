/** The dialog for a new project, or for changing one. Its HTML is in src/partials/project-dialog.njk. */
import { handleForm, showFailure } from "./form.js";
import { fill, html } from "./html.js";

const dialog = document.getElementById("project-dialog");
const form = dialog.querySelector("form");
let project = null;
let members = [];

/** Tells the form which people can lead, and which project it changes. */
export function setProjectForm(team, changed = null) {
  members = team.members;
  project = changed;
}

dialog.addEventListener("show.bs.modal", () => {
  fill(form.leadId, [
    html`<option value="">Nobody yet</option>`,
    ...members.map((m) => html`<option value="${m.id}">${m.name}</option>`),
  ]);
  const start = project ?? { name: "", note: "", status: "active", dueOn: "", leadId: members[0]?.id };
  for (const name of ["name", "note", "status", "dueOn", "leadId"]) form.elements[name].value = start[name] ?? "";
  showFailure(form, null);
});
dialog.addEventListener("shown.bs.modal", () => form.elements.name.focus());

/** `done` gets the saved project after the dialog has closed. */
export function onProjectSaved(done) {
  handleForm(
    form,
    (values) => {
      // An empty date or person means "none", which the API expects as null.
      const body = { ...values, dueOn: values.dueOn || null, leadId: values.leadId || null };
      return project ? ["PUT", `/projects/${project.id}`, body] : ["POST", "/projects", body];
    },
    (saved) => {
      bootstrap.Modal.getInstance(dialog).hide();
      return done(saved);
    },
  );
}
