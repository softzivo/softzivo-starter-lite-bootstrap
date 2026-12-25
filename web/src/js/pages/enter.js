/** The pages for people without an account: log in, register, join, forgotten password, new password. */
import { base, getJson } from "../lib/api.js";
import { handleForm } from "../lib/form.js";

const element = (id) => document.getElementById(id);
const secret = location.pathname.split("/").at(-1);
const openApp = () => location.replace(`${base}app`);
const signedInUser = () => getJson("/auth/me").catch(() => null);

const forms = {
  login: (form) => handleForm(form, (values) => ["POST", "/auth/login", values], openApp),

  register: (form) => handleForm(form, (values) => ["POST", "/auth/register", values], openApp),

  reset: (form) => handleForm(form, (values) => ["POST", "/auth/reset", { ...values, secret }], openApp),

  forgot: (form) =>
    handleForm(
      form,
      (values) => ["POST", "/auth/forgot", values],
      (_, { email }) => {
        form.hidden = true;
        element("sent").textContent = `If ${email} has an account, a link is on its way. It works for one hour.`;
      },
    ),

  async join(form) {
    handleForm(form, (values) => ["POST", "/auth/join", { ...values, secret }], openApp);
    try {
      const [invite, user] = await Promise.all([getJson(`/auth/invites/${secret}`), signedInUser()]);
      element("title").textContent = `Join ${invite.team}`;
      element("intro").textContent = user
        ? `You are logged in as ${user.email}. Joining creates a separate account.`
        : "Choose a name and a password to get started.";
      form.elements.email.value = invite.email;
      form.hidden = false;
    } catch (error) {
      const ended = error.status === 404;
      element("title").textContent = ended ? "This invite no longer works" : "This page couldn’t load";
      element("intro").textContent = ended
        ? "It is too old or was already used. Ask the team for a new one."
        : "Reload it in a moment.";
    }
    element("card").hidden = false;
  },
};

const form = document.querySelector("form[data-form]");
forms[form.dataset.form](form);

// Somebody who is logged in has no use for these two pages.
if (["login", "register"].includes(form.dataset.form) && (await signedInUser())) openApp();
