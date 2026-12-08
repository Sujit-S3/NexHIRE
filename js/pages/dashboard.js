import { el, link, heading, empty } from "../utils.js";
import { state, statuses, completion, subscribe } from "../state.js";
import { workspace } from "../components/sidebar.js";
import { cards } from "../components/jobCard.js";
import { jobs, byId } from "../data/jobs.js";
export async function dashboard() {
  const { default: Chart } = await import("chart.js/auto");
  const root = el("div", {});
  let charts = [];
  const destroyCharts = () => {
    charts.forEach((c) => c.destroy());
    charts = [];
  };
  function draw() {
    destroyCharts();
    const apps = state.applications,
      counts = statuses.map((s) => apps.filter((a) => a.status === s).length),
      times = Array.from({ length: 7 }, (_, i) => {
        const day = new Date();
        day.setDate(day.getDate() - 6 + i);
        return day;
      }),
      weekly = times.map(
        (d) =>
          apps.filter(
            (a) =>
              new Date(a.timeline[0].at).toDateString() === d.toDateString(),
          ).length,
      ),
      progress = statuses
        .slice(0, 5)
        .map(
          (s) =>
            apps.filter((a) => a.timeline.some((e) => e.status === s)).length,
        ),
      palette = [
        "#6861e4",
        "#ab85dd",
        "#449482",
        "#537dbb",
        "#739348",
        "#bb6571",
        "#888b98",
      ];
    function plot(title, type, labels, data) {
      const canvas = el("canvas", {
        role: "img",
        "aria-label":
          title + ". " + labels.map((x, i) => x + " " + data[i]).join(", "),
      });
      charts.push(
        new Chart(canvas, {
          type,
          data: {
            labels,
            datasets: [
              {
                label: title,
                data,
                backgroundColor: type === "doughnut" ? palette : "#7764d8",
                borderColor: "#7666d8",
                borderWidth: type === "line" ? 2 : 0,
                tension: 0.3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            ...(type !== "doughnut"
              ? {
                  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                }
              : {}),
          },
        }),
      );
      return el(
        "section",
        { class: "panel" },
        el("h3", {}, title),
        el("div", { class: "chart-box" }, canvas),
        el(
          "small",
          { class: "hint" },
          labels.map((s, i) => s + " " + data[i]).join(" · "),
        ),
      );
    }
    const recent = apps
      .flatMap((a) => a.timeline.map((e) => ({ ...e, job: a.job })))
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 4);
    root.replaceChildren(
      heading(
        "CANDIDATE WORKSPACE",
        "Your dashboard",
        "A snapshot of your job search.",
      ),
      el(
        "div",
        { class: "metric-grid" },
        [
          ["Total applications", apps.length, "/applications"],
          ["Saved jobs", state.saved.length, "/saved"],
          ["Interviews scheduled", counts[3], "/applications"],
          ["Shortlisted", counts[2], "/applications"],
          ["Profile completion", completion(state.profile) + "%", "/profile"],
        ].map(([t, v, h]) =>
          link([el("small", {}, t), el("strong", {}, v)], h, "metric"),
        ),
      ),
      el(
        "div",
        { class: "chart-grid" },
        plot("Status distribution", "doughnut", statuses, counts),
        plot(
          "Weekly application activity",
          "line",
          times.map((d) => d.toLocaleDateString("en", { weekday: "short" })),
          weekly,
        ),
        plot("Application progress", "bar", statuses.slice(0, 5), progress),
      ),
      el("h2", { class: "section-title" }, "Recent activity"),
      recent.length
        ? el(
            "div",
            { class: "panel" },
            recent.map((e) =>
              el("p", {}, e.status + " · " + byId(e.job).title),
            ),
          )
        : empty(
            "No application activity yet",
            "Your application updates will appear here.",
          ),
      el("h2", { class: "section-title" }, "Recommended jobs"),
      cards(
        [...jobs]
          .sort(
            (a, b) =>
              Number(
                state.saved.some((id) => byId(id)?.category === b.category),
              ) -
              Number(
                state.saved.some((id) => byId(id)?.category === a.category),
              ),
          )
          .slice(0, 3),
      ),
    );
  }
  draw();
  const stop = subscribe((t) => {
    if (["saved", "applications", "profile", "reset", "theme"].includes(t))
      draw();
  });
  return {
    node: workspace(root),
    destroy: () => {
      stop();
      destroyCharts();
    },
  };
}
