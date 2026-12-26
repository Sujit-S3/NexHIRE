import { el, button, link, eyebrow, icon } from "../utils.js";
import { field } from "../components/fields.js";
import { email, required } from "../validation.js";
import { loginAccount, demoEmail } from "../auth.js";
import { startSession } from "../state.js";
import { go, destination } from "../router.js";
export function login() {
  const mail = field("Email address", "email", "email", {
      autocomplete: "username",
      required: true,
    }),
    pass = field("Password", "password", "password", {
      autocomplete: "current-password",
      required: true,
    }),
    remember = el("input", { type: "checkbox" }),
    error = el("p", { class: "error", role: "status" });
  const valid = () => {
    const a = email(mail.input.value),
      b = required(pass.input.value);
    mail.feedback(a);
    pass.feedback(b);
    if (a || b) (a ? mail : pass).input.focus();
    return !a && !b;
  };
  const form = el(
    "form",
    {
      class: "form-stack",
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        if (valid()) {
          if (
            await loginAccount(
              mail.input.value,
              pass.input.value,
              remember.checked,
            )
          )
            go(destination(), true);
          else
            error.textContent =
              "Email or password does not match a demo account.";
        }
      },
    },
    mail.wrap,
    pass.wrap,
    el("label", { class: "check" }, remember, "Remember me for 7 days"),
    error,
    el("button", { class: "primary" }, "Sign in"),
  );
  mail.input.addEventListener("input", () =>
    mail.feedback(email(mail.input.value)),
  );
  pass.input.addEventListener("input", () =>
    pass.feedback(required(pass.input.value)),
  );
  return el(
    "section",
    { class: "auth-panel" },
    eyebrow("CANDIDATE WORKSPACE"),
    el("h1", {}, "Welcome back"),
    el("p", {}, "Sign in with fictional credentials to save roles and track simulated applications."),
    form,
    button(
      [icon("person-circle"), " Explore with demo account"],
      () => {
        startSession("demo", remember.checked);
        go(destination(), true);
      },
      "btn-secondary wide",
    ),
    el(
      "small",
      { class: "hint" },
      "Fictional login: " + demoEmail + " / Explore-Hire!27",
    ),
    link("Create an account", "/register" + location.search),
  );
}
