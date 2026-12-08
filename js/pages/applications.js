import {
  el,
  link,
  button,
  heading,
  empty,
  select,
  dateText,
} from "../utils.js";
import { state, statuses, changeStatus, subscribe } from "../state.js";
import { byId } from "../data/jobs.js";
import { workspace } from "../components/sidebar.js";
import { modal } from "../components/modal.js";
export function applications() {
  const list = el("div", { class: "stack" }),
    count = el("p", { role: "status" }),
    q = el("input", {
      type: "search",
      "aria-label": "Search applications",
      placeholder: "Search role or company",
    }),
    filter = select("Application status", [["", "All statuses"], ...statuses]);
  function detail(a) {
    const j = byId(a.job);
    const choose = select(
      "Simulated recruiter decision",
      statuses.filter((s) => s !== "Withdrawn"),
      a.status,
    );
    modal(
      j.title,
      el(
        "div",
        {},
        el("p", {}, j.company.name + " · " + a.status),
        el("h3", {}, "Application timeline"),
        el(
          "ol",
          { class: "timeline" },
          a.timeline.map((e) =>
            el("li", {}, el("strong", {}, e.status), " · " + dateText(e.at)),
          ),
        ),
        a.status !== "Withdrawn" &&
          el(
            "div",
            { class: "demo-control" },
            el("label", {}, "Demo control · simulate a status change", choose),
            el("small", {}, "This simulates a recruiter decision."),
          ),
      ),
      a.status === "Withdrawn"
        ? []
        : [
            [
              "Save simulated status",
              () => changeStatus(a.job, choose.value),
              "primary",
            ],
          ],
    );
  }
  function draw() {
    const found = state.applications.filter((a) => {
      const j = byId(a.job);
      return (
        (!filter.value || a.status === filter.value) &&
        (j.title + " " + j.company.name)
          .toLowerCase()
          .includes(q.value.toLowerCase())
      );
    });
    count.textContent =
      found.length + " of " + state.applications.length + " applications";
    list.replaceChildren(
      ...found.map((a) => {
        const j = byId(a.job);
        return el(
          "article",
          { class: "panel tracking" },
          el(
            "div",
            {},
            el("small", {}, j.company.name),
            el("h3", {}, link(j.title, "/jobs/" + j.id)),
            el("span", { class: "pill" }, a.status),
          ),
          el(
            "div",
            { class: "actions" },
            button("View details", () => detail(a)),
            a.status !== "Withdrawn" &&
              button(
                "Withdraw",
                () =>
                  modal(
                    "Withdraw application?",
                    el(
                      "p",
                      {},
                      "Withdrawal is final for this demo application.",
                    ),
                    [
                      ["Keep application", null, "btn-secondary"],
                      [
                        "Confirm withdrawal",
                        () => changeStatus(j.id, "Withdrawn"),
                        "danger",
                      ],
                    ],
                  ),
                "text-btn",
              ),
          ),
        );
      }),
    );
    if (!found.length)
      list.append(
        empty(
          "No applications to show",
          state.applications.length
            ? "Try another search or status."
            : "Apply to a role to start tracking it here.",
          link("Explore jobs", "/jobs", "primary"),
        ),
      );
  }
  q.addEventListener("input", draw);
  filter.addEventListener("change", draw);
  draw();
  return {
    node: workspace([
      heading(
        "CANDIDATE ACTIVITY",
        "Applications",
        "Track your applications and explore simulated hiring stages.",
      ),
      el("div", { class: "toolbar" }, q, filter),
      count,
      list,
    ]),
    destroy: subscribe((t) => {
      if (t === "applications") draw();
    }),
  };
}
