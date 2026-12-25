import { send } from "./api.js";

/** Shows what went wrong: next to each field, and at the end of the form. Null clears it. */
export function showFailure(form, failure) {
  const rest = [];
  for (const input of form.querySelectorAll("[name]")) {
    const error = failure?.fields[input.name];
    input.classList.toggle("is-invalid", Boolean(error));
    if (error) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");

    const note = document.getElementById(`${input.id}-note`);
    if (note) {
      note.dataset.hint ??= note.textContent;
      note.textContent = error ?? note.dataset.hint;
      note.classList.toggle("text-danger", Boolean(error));
    } else if (error) {
      rest.push(error);
    }
  }
  showMessage(form, rest[0] ?? failure?.message ?? "", "danger");
}

export function showMessage(form, text, tone = "success") {
  const message = form.querySelector("[data-message]");
  message.textContent = text;
  message.className = `mb-0 text-${tone}`;
}

/**
 * Sends a form to the API without leaving the page. `request` turns the values
 * into [method, path, body], and `done` runs after it worked.
 */
export function handleForm(form, request, done) {
  const button = form.querySelector("[type=submit]");

  form.addEventListener("input", () => showMessage(form, ""));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    button.disabled = true;
    const { data, failure } = await send(...request(values));
    showFailure(form, failure);
    if (!failure) await done(data, values);
    button.disabled = false;
  });
}
