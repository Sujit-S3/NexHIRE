import { el, icon, link, button, money } from "../utils.js";
import { state, toggleSave } from "../state.js";
import { go } from "../router.js";
import { toast } from "./toast.js";
export const companyMark = (c) =>
  el(
    "span",
    { class: "company-mark", style: "--company:" + c.color },
    icon(c.icon),
  );
export function saveButton(j, text = false) {
  const b = button(
    "",
    () => {
      if (!state.session) {
        go("/login?next=" + encodeURIComponent("/jobs/" + j.id));
        return;
      }
      toggleSave(j.id);
      sync();
      toast(
        state.saved.includes(j.id)
          ? "Added to saved jobs"
          : "Removed from saved jobs",
      );
    },
    text ? "btn-secondary" : "save-btn",
  );
  function sync() {
    const yes = state.saved.includes(j.id);
    b.replaceChildren(
      icon(yes ? "bookmark-fill" : "bookmark"),
      ...(text ? [yes ? " Saved" : " Save job"] : []),
    );
    b.setAttribute(
      "aria-label",
      (text
        ? yes
          ? "Saved · remove "
          : "Save job · "
        : yes
          ? "Unsave "
          : "Save ") + j.title,
    );
    b.setAttribute("aria-pressed", String(yes));
  }
  sync();
  return b;
}
export function jobCard(j) {
  const card = document
    .querySelector("#job-template")
    .content.firstElementChild.cloneNode(true);
  card.dataset.job = j.id;
  card.append(
    el(
      "div",
      { class: "card-top" },
      companyMark(j.company),
      el(
        "div",
        { class: "company-info" },
        el("strong", {}, j.company.name),
        el("small", {}, j.days === 0 ? "Posted today" : j.days + "d ago"),
      ),
      saveButton(j),
    ),
    el("h3", {}, link(j.title, "/jobs/" + j.id)),
    el("div", { class: "location" }, icon("geo-alt"), j.location + ", India"),
    el(
      "div",
      { class: "tags" },
      el("span", { class: "pill mode-" + j.mode.toLowerCase() }, j.mode),
      el("span", { class: "pill" }, j.type),
      el("span", { class: "pill" }, j.level),
    ),
    el(
      "div",
      { class: "card-foot" },
      el("strong", {}, money(j)),
      link("View role", "/jobs/" + j.id),
    ),
  );
  return card;
}
export const cards = (list) =>
  el("div", { class: "card-grid" }, list.map(jobCard));
