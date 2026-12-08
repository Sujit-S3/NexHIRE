import { el, button, icon, uniqueId } from "../utils.js";
export function modal(title, content, actions = []) {
  const id = uniqueId();
  const dialog = el(
    "dialog",
    { "aria-labelledby": id },
    el(
      "div",
      { class: "modal-heading" },
      el("h2", { id }, title),
      button(icon("x-lg"), () => dialog.close(), "icon-btn", {
        "aria-label": "Close dialog",
      }),
    ),
    content,
    el(
      "div",
      { class: "actions" },
      actions.map(([label, fn, cls]) =>
        button(
          label,
          () => {
            dialog.close();
            fn?.();
          },
          cls,
        ),
      ),
    ),
  );
  document.body.append(dialog);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  dialog.showModal();
  return dialog;
}
