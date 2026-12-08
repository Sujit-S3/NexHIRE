import { el, button, icon, uniqueId } from "../utils.js";
export function field(label, name, type = "text", attrs = {}) {
  const id = uniqueId(),
    input = el("input", { id, name, type, ...attrs }),
    error = el("small", { id: id + "-error", class: "error" });
  input.setAttribute("aria-describedby", error.id);
  const wrap = el("div", { class: "field" }, el("label", { for: id }, label));
  if (type === "password") {
    const toggle = button(
      icon("eye"),
      () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        toggle.replaceChildren(icon(show ? "eye-slash" : "eye"));
        toggle.setAttribute("aria-label", (show ? "Hide " : "Show ") + label);
      },
      "visibility",
      { "aria-label": "Show " + label },
    );
    wrap.append(el("div", { class: "password-wrap" }, input, toggle));
  } else wrap.append(input);
  wrap.append(error);
  return {
    input,
    wrap,
    error,
    feedback(message, visible = true) {
      error.textContent = visible ? message : "";
      input.classList.toggle("invalid", !!message && visible);
      input.classList.toggle("valid", !message && visible);
      input.setAttribute("aria-invalid", String(!!message && visible));
    },
  };
}
