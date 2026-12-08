import { el, link, eyebrow } from "../utils.js";
import { field } from "../components/fields.js";
import * as v from "../validation.js";
import { state, setProfile } from "../state.js";
import { exists, registerAccount } from "../auth.js";
import { go, destination } from "../router.js";
export function register() {
  const defs = [
    ["Full name", "name", "text"],
    ["Email address", "email", "email"],
    ["Mobile number", "mobile", "tel"],
    ["Date of birth", "birth", "date"],
    ["Password", "password", "password"],
    ["Confirm password", "confirm", "password"],
  ];
  const fields = Object.fromEntries(
    defs.map(([l, k, t]) => [
      k,
      field(l, k, t, {
        required: true,
        autocomplete:
          { name: "name", email: "email", mobile: "tel", birth: "bday" }[k] ||
          "new-password",
      }),
    ]),
  );
  const terms = el("input", { type: "checkbox", required: true }),
    submit = el(
      "button",
      { class: "primary", type: "submit", disabled: true },
      "Create account",
    ),
    check = el("ul", { class: "checklist" }),
    meter = el("progress", {
      max: 6,
      value: 0,
      "aria-label": "Password strength",
    }),
    strength = el("strong", {}),
    form = el("form", { novalidate: true, class: "form-stack" }),
    seen = new Set();
  function validate(all = false) {
    const data = Object.fromEntries(
      Object.entries(fields).map(([k, f]) => [k, f.input.value]),
    );
    const rules = v.passwordChecks(data.password, data.name, data.email),
      n = rules.filter((r) => r[1]).length;
    const errors = {
      name: v.fullName(data.name),
      email:
        v.email(data.email) ||
        (exists(data.email) ? "This demo email is already registered." : ""),
      mobile: v.phone(data.mobile),
      birth: v.birth(data.birth),
      password: n === 6 ? "" : "Meet all password requirements.",
      confirm:
        data.confirm && data.confirm === data.password
          ? ""
          : "Passwords must match.",
    };
    for (const [k, f] of Object.entries(fields))
      f.feedback(errors[k], all || seen.has(k));
    meter.value = n;
    strength.textContent = n === 6 ? "Strong" : n >= 3 ? "Medium" : "Weak";
    check.replaceChildren(
      ...rules.map(([label, ok]) =>
        el("li", { class: ok ? "met" : "" }, ok ? "✓ " : "○ ", label),
      ),
    );
    submit.disabled = Object.values(errors).some(Boolean) || !terms.checked;
    return !submit.disabled;
  }
  form.addEventListener("input", (e) => {
    seen.add(e.target.name);
    validate();
  });
  fields.mobile.input.addEventListener("blur", () => {
    if (!v.phone(fields.mobile.input.value))
      fields.mobile.input.value = v.normalizePhone(fields.mobile.input.value);
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate(true)) {
      form.querySelector("[aria-invalid=true]")?.focus();
      return;
    }
    submit.disabled = true;
    if (
      await registerAccount(
        fields.email.input.value,
        fields.password.input.value,
      )
    ) {
      setProfile({ ...state.profile, name: fields.name.input.value.trim() });
      go(destination(), true);
    } else validate(true);
  });
  form.append(
    ...Object.values(fields).map((f) => f.wrap),
    el(
      "div",
      { class: "strength" },
      el("div", {}, "Password strength · ", strength),
      meter,
      check,
    ),
    el(
      "p",
      { class: "hint" },
      "Demo terms: use fictional information. You must be 18 or older. Registration lasts in this open tab.",
    ),
    el(
      "label",
      { class: "check" },
      terms,
      "I accept the demo terms and conditions.",
    ),
    submit,
  );
  validate();
  return el(
    "section",
    { class: "auth-panel" },
    eyebrow("CANDIDATE ACCOUNT"),
    el("h1", {}, "Create your account"),
    form,
    link("Already registered? Sign in", "/login" + location.search),
  );
}
