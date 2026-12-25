/** What every page of the app does: read its data, draw it, and read it again after a change. */
import { base, getJson, send } from "./api.js";
import { fill } from "./html.js";
import { avatar } from "./parts.js";

const element = (id) => document.getElementById(id);
let current;

/**
 * `read` asks the API for the page's data. `draw` puts it on the page, together
 * with the signed-in user. Both run again after every change.
 */
export function startPage({ read = () => null, draw }) {
  current = { read, draw };
  return reload();
}

export async function reload() {
  try {
    const [user, data] = await Promise.all([getJson("/auth/me"), current.read()]);
    fill(element("menu-avatar"), avatar(user.name));
    element("menu-name").textContent = user.name;
    element("menu-team").textContent = user.team;
    current.draw(data, user);
    show("page");
  } catch (error) {
    if (error.status === 401) location.replace(`${base}login`);
    else if (error.status === 404) show("missing");
    else {
      console.error(error);
      show("down");
    }
  }
}

function show(part) {
  for (const id of ["page", "missing", "down"]) element(id).hidden = id !== part;
}

// The back button can bring back a page as it was. Its data may be old by now.
addEventListener("pageshow", (event) => event.persisted && reload());

let busy = false;

/**
 * For buttons that change something at once. Shows a failure in `message`,
 * otherwise reads the page again. Returns whether it worked.
 */
export async function change(message, method, path, body) {
  if (busy) return false;
  busy = true;
  const { failure } = await send(method, path, body);
  message.textContent = failure?.message ?? "";
  if (!failure) await reload();
  busy = false;
  return !failure;
}

/** Runs `action` when something inside `area` that matches `selector` is clicked, now or later. */
export function onClick(area, selector, action) {
  area.addEventListener("click", (event) => {
    const found = event.target.closest(selector);
    if (found) action(found, event);
  });
}

// The buttons of `askFirst`: the first opens the question, "Keep" closes it.
onClick(document, "[data-ask] > button", (button) => {
  const answers = button.nextElementSibling;
  button.hidden = true;
  answers.hidden = false;
  answers.querySelector("button").focus();
});
onClick(document, "[data-keep]", (button) => {
  const answers = button.parentElement;
  answers.hidden = true;
  answers.previousElementSibling.hidden = false;
  answers.previousElementSibling.focus();
});

element("log-out").addEventListener("click", async () => {
  const { failure } = await send("POST", "/auth/logout");
  if (failure) element("log-out-message").textContent = "Couldn’t log out. Try again.";
  else location.replace(`${base}login`);
});
element("reload").addEventListener("click", () => location.reload());
