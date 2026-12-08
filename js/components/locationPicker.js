import { el, icon, button, uniqueId } from "../utils.js";
import { locations } from "../data/jobs.js";
export function locationPicker() {
  let value = "";
  const label = el("span", {}, "Anywhere"),
    menu = el("div", { class: "location-menu", id: uniqueId() }),
    trigger = el(
      "summary",
      { "aria-label": "Choose location: Anywhere", "aria-controls": menu.id },
      icon("geo-alt"),
      label,
      icon("chevron-down"),
    ),
    picker = el("details", { class: "location-picker" }, trigger, menu);
  for (const option of ["", ...locations])
    menu.append(
      button(
        option || "Anywhere",
        () => {
          value = option;
          label.textContent = option || "Anywhere";
          trigger.setAttribute(
            "aria-label",
            "Choose location: " + label.textContent,
          );
          picker.open = false;
          trigger.focus();
        },
        "location-option",
      ),
    );
  picker.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      picker.open = false;
      trigger.focus();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      picker.open = true;
      const options = [...menu.children],
        current = options.indexOf(document.activeElement);
      options[
        (current + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
          options.length
      ].focus();
    }
  });
  picker.addEventListener("focusout", (e) => {
    if (!picker.contains(e.relatedTarget)) picker.open = false;
  });
  const outside = (e) => {
    if (!picker.contains(e.target)) picker.open = false;
  };
  document.addEventListener("pointerdown", outside);
  return {
    node: picker,
    get value() {
      return value;
    },
    destroy: () => document.removeEventListener("pointerdown", outside),
  };
}
