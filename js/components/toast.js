import { el, icon, button } from "../utils.js";
export function toast(message) {
  const n = el(
    "div",
    { class: "notice" },
    icon("check-circle"),
    message,
    button(icon("x-lg"), () => n.remove(), "icon-btn", {
      "aria-label": "Dismiss notification",
    }),
  );
  document.querySelector("#toasts").appendChild(n);
  setTimeout(() => n.remove(), 4000);
}
