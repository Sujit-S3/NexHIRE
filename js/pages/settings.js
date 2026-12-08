import { el, button, heading } from "../utils.js";
import { state, setTheme, endSession, reset } from "../state.js";
import { workspace } from "../components/sidebar.js";
import { go } from "../router.js";
import { modal } from "../components/modal.js";
import { toast } from "../components/toast.js";
export function settings() {
  return workspace([
    heading(
      "WORKSPACE PREFERENCES",
      "Account settings",
      "Manage the appearance and local data of this demonstration.",
    ),
    el(
      "div",
      { class: "stack" },
      el(
        "section",
        { class: "panel" },
        el("h2", {}, "Appearance"),
        el("p", {}, "Choose a theme for this browser."),
        el(
          "div",
          { class: "actions" },
          ["Light", "Dark"].map((t) =>
            button(t, () => {
              setTheme(t.toLowerCase());
              toast(t + " theme enabled");
            }),
          ),
        ),
      ),
      el(
        "section",
        { class: "panel" },
        el("h2", {}, "Demo session"),
        el(
          "p",
          {},
          "Session expires " +
            new Date(state.session.until).toLocaleString() +
            ".",
        ),
        el(
          "div",
          { class: "actions" },
          button("Simulate expiration", () => {
            endSession();
            go("/login?next=/settings", true);
            toast("Demo session expired");
          }),
          button("Sign out", () => {
            endSession();
            go("/", true);
          }),
        ),
      ),
      el(
        "section",
        { class: "panel" },
        el("h2", {}, "Reset demo data"),
        el(
          "p",
          {},
          "Clear this candidate’s saved jobs, applications, profile and drafts, and reset browser preferences.",
        ),
        button(
          "Reset demonstration data",
          () =>
            modal(
              "Reset demonstration data?",
              el("p", {}, "This will clear the demo records described above."),
              [
                ["Cancel", null, "btn-secondary"],
                [
                  "Reset data",
                  () => {
                    reset();
                    toast("Demo data reset");
                  },
                  "danger",
                ],
              ],
            ),
          "danger",
        ),
      ),
    ),
  ]);
}
