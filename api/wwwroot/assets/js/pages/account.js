import { handleForm, showMessage } from "../lib/form.js";
import { reload, startPage } from "../lib/page.js";

const nameForm = document.getElementById("name-form");
const passwordForm = document.getElementById("password-form");

startPage({
  draw(_, user) {
    if (document.activeElement !== nameForm.elements.name) nameForm.elements.name.value = user.name;
    nameForm.elements.email.value = user.email;
  },
});

handleForm(
  nameForm,
  ({ name }) => ["PUT", "/account", { name }],
  async () => {
    await reload();
    showMessage(nameForm, "Saved");
  },
);

handleForm(
  passwordForm,
  (values) => ["PUT", "/account/password", values],
  () => {
    passwordForm.reset();
    showMessage(passwordForm, "Changed. Your other devices are logged out.");
  },
);

for (const input of document.querySelectorAll("[name=color-mode]")) {
  input.checked = input.value === savedColorMode();
  input.addEventListener("change", () => setColorMode(input.value));
}
