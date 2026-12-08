import {
  el,
  icon,
  button,
  select,
  formField,
  heading,
  empty,
  debounce,
} from "../utils.js";
import { jobs, categories, locations, filterJobs } from "../data/jobs.js";
import { jobCard } from "../components/jobCard.js";
import { state, setPrefs } from "../state.js";
export function discovery({ params }) {
  const keys = [
      "q",
      "category",
      "location",
      "level",
      "mode",
      "type",
      "salary",
      "sort",
    ],
    f = params.size
      ? Object.fromEntries(keys.map((k) => [k, params.get(k) || ""]))
      : { ...state.preferences };
  let page = 1;
  const list = el("div", { class: "card-grid discovery-grid" }),
    count = el("strong", { role: "status" }),
    pages = el("div", { class: "pagination-row" }),
    filters = el("div", { class: "filters" }),
    search = el("input", {
      type: "search",
      value: f.q || "",
      placeholder: "Search title, company or skills",
      "aria-label": "Search jobs",
    }),
    inputs = {};
  function draw() {
    if (!list.isConnected && wasMounted) return;
    setPrefs({ ...f });
    const all = filterJobs(jobs, f),
      total = Math.max(1, Math.ceil(all.length / 6));
    page = Math.min(page, total);
    count.textContent =
      all.length + " " + (all.length === 1 ? "opportunity" : "opportunities");
    const fragment = document.createDocumentFragment();
    all
      .slice((page - 1) * 6, page * 6)
      .forEach((j) => fragment.appendChild(jobCard(j)));
    list.replaceChildren(fragment);
    if (!all.length)
      list.append(
        empty(
          "No matching opportunities",
          "Try another keyword or clear your filters.",
          button("Clear filters", clear),
        ),
      );
    pages.replaceChildren(
      ...(total > 1
        ? [
            button(
              "Previous",
              () => {
                page--;
                draw();
              },
              "btn-secondary",
              { disabled: page === 1 },
            ),
            el("span", {}, "Page " + page + " of " + total),
            button(
              "Next",
              () => {
                page++;
                draw();
              },
              "btn-secondary",
              { disabled: page === total },
            ),
          ]
        : []),
    );
  }
  let wasMounted = false;
  function change() {
    page = 1;
    draw();
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
    history.replaceState({}, "", "/jobs" + (qs.size ? "?" + qs : ""));
  }
  function clear() {
    keys.forEach((k) => (f[k] = ""));
    search.value = "";
    Object.values(inputs).forEach((n) => (n.selectedIndex = 0));
    change();
  }
  search.addEventListener(
    "input",
    debounce(() => {
      if (!search.isConnected) return;
      f.q = search.value;
      change();
    }),
  );
  function control(k, label, values) {
    const s = select(label, values, f[k] || "");
    inputs[k] = s;
    s.addEventListener("change", () => {
      f[k] = s.value;
      change();
    });
    return formField(label, s);
  }
  for (const [k, l, opts] of [
    ["location", "Location", locations],
    ["category", "Category", categories],
    ["level", "Experience", ["Entry-level", "Mid-level", "Senior"]],
    ["mode", "Workplace", ["Remote", "Hybrid", "On-site"]],
    ["type", "Employment", ["Internship", "Full-time", "Part-time"]],
    [
      "salary",
      "Minimum salary",
      [
        ["10", "₹10 LPA"],
        ["15", "₹15 LPA"],
        ["20", "₹20 LPA"],
      ],
    ],
  ])
    filters.append(control(k, l, [["", "Any " + l.toLowerCase()], ...opts]));
  const toggle = button(
    [icon("sliders"), " Filters"],
    () => {
      const open = filters.classList.toggle("expanded");
      toggle.setAttribute("aria-expanded", String(open));
    },
    "btn-secondary filter-toggle",
    { "aria-expanded": "false" },
  );
  const root = el(
    "section",
    { class: "shell inner-page" },
    heading(
      "OPPORTUNITY BOARD",
      "Find your next role",
      "Explore opportunities across teams, specialties and locations.",
    ),
    el(
      "div",
      { class: "panel search-panel" },
      el(
        "div",
        { class: "search-row" },
        icon("search"),
        search,
        toggle,
        button("Clear all", clear, "text-btn"),
      ),
      filters,
    ),
    el(
      "div",
      { class: "results-bar" },
      count,
      control("sort", "Sort by", [
        ["", "Relevance"],
        ["salary", "Highest salary"],
        ["date", "Newest first"],
      ]),
    ),
    list,
    pages,
  );
  draw();
  queueMicrotask(() => (wasMounted = true));
  return root;
}
