import { el, icon, link } from "../utils.js";
export function workspace(content) {
  const items = [
    ["grid", "Dashboard", "dashboard"],
    ["bookmark", "Saved jobs", "saved"],
    ["briefcase", "Applications", "applications"],
    ["person", "Profile", "profile"],
    ["sliders", "Settings", "settings"],
  ];
  return el(
    "div",
    { class: "shell workspace" },
    el(
      "aside",
      {},
      el("div", { class: "eyebrow" }, "WORKSPACE"),
      el(
        "nav",
        { "aria-label": "Candidate workspace" },
        items.map(([i, t, r]) =>
          link(
            [icon(i), t],
            "/" + r,
            location.pathname === "/" + r ? "selected" : "",
          ),
        ),
      ),
    ),
    el("section", { class: "workspace-main" }, content),
  );
}
