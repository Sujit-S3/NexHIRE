import { el, link, heading, empty } from "../utils.js";
import { state, subscribe } from "../state.js";
import { byId } from "../data/jobs.js";
import { cards } from "../components/jobCard.js";
import { workspace } from "../components/sidebar.js";
export function saved() {
  const body = el("div", {});
  function draw() {
    body.replaceChildren(
      heading(
        "YOUR SHORTLIST",
        "Saved jobs",
        state.saved.length + " saved opportunities",
      ),
      state.saved.length
        ? cards(state.saved.map(byId))
        : empty(
            "Your shortlist is ready",
            "Save a role using the bookmark on any job card.",
            link("Discover jobs", "/jobs", "primary"),
          ),
    );
  }
  draw();
  return {
    node: workspace(body),
    destroy: subscribe((t) => {
      if (t === "saved") draw();
    }),
  };
}
