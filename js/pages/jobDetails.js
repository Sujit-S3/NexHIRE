import { el, link, icon, heading, money, dateText } from "../utils.js";
import { jobs, byId } from "../data/jobs.js";
import { cards, saveButton, companyMark } from "../components/jobCard.js";
import { state } from "../state.js";
import { notFound } from "./notFound.js";
export function details({ id }) {
  const j = byId(id);
  if (!j) return notFound();
  const applied = state.applications.some((a) => a.job === id);
  return el(
    "section",
    { class: "shell inner-page" },
    link("‹ Back to opportunities", "/jobs", "back"),
    el(
      "div",
      { class: "detail-grid" },
      el(
        "article",
        { class: "panel detail-copy" },
        companyMark(j.company),
        heading(
          j.company.name,
          j.title,
          j.company.industry + " · " + j.location + ", India",
        ),
        el(
          "div",
          { class: "tags" },
          [j.mode, j.type, j.level].map((s) =>
            el("span", { class: "pill" }, s),
          ),
        ),
        el("h2", {}, "About the role"),
        el("p", {}, j.description),
        el("h2", {}, "Required skills"),
        el(
          "div",
          { class: "tags" },
          j.skills.map((s) => el("span", { class: "pill" }, s)),
        ),
        el("h2", {}, "Experience"),
        el(
          "p",
          {},
          j.level +
            " · " +
            {
              Senior: "5+ years",
              "Mid-level": "2–5 years",
              "Entry-level": "0–2 years",
            }[j.level],
        ),
        el("h2", {}, "Benefits"),
        el(
          "ul",
          {},
          j.benefits.map((b) => el("li", {}, b)),
        ),
      ),
      el(
        "aside",
        { class: "panel summary" },
        el("h2", {}, "Role overview"),
        el("p", {}, icon("cash-stack"), " " + money(j)),
        el("p", {}, icon("calendar3"), " Apply by " + dateText(j.deadline)),
        link(
          applied ? "View application" : "Apply now",
          applied ? "/applications" : "/apply/" + id,
          "primary",
        ),
        saveButton(j, true),
      ),
    ),
    el("h2", { class: "section-title" }, "Similar opportunities"),
    cards(
      jobs
        .filter(
          (x) =>
            x.id !== id && (x.category === j.category || x.level === j.level),
        )
        .slice(0, 3),
    ),
  );
}
