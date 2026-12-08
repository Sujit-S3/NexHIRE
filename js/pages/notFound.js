import { el, link, heading } from "../utils.js";
export function notFound() {
  return el(
    "section",
    { class: "shell inner-page" },
    heading(
      "404",
      "Page unavailable",
      "This address does not match a page or an available job.",
    ),
    link("Explore available jobs", "/jobs", "primary"),
  );
}
