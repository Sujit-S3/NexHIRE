import { el, button, heading, formField, icon } from "../utils.js";
import { state, setProfile, completion } from "../state.js";
import { workspace } from "../components/sidebar.js";
import { fullName, url } from "../validation.js";
import { toast } from "../components/toast.js";
export function profile() {
  const root = el("div", {});
  function draw(edit = false) {
    const draft = { ...state.profile, skills: [...state.profile.skills] },
      p = draft;
    const percent = el("strong", {}),
      meter = el("progress", { max: 100, "aria-label": "Profile completion" });
    function update() {
      meter.value = completion(p);
      percent.textContent = meter.value + "% complete";
    }
    update();
    const fields = el("div", { class: "form-stack" }),
      checks = [];
    for (const [k, label, max] of [
      ["name", "Full name", 100],
      ["headline", "Professional headline", 100],
      ["bio", "Bio", 400],
      ["education", "Education", 150],
      ["experience", "Experience", 240],
      ["portfolio", "Portfolio URL", 240],
    ]) {
      if (!edit) {
        fields.append(
          el(
            "div",
            {},
            el("strong", {}, label),
            el("p", {}, p[k] || "Not added"),
          ),
        );
        continue;
      }
      const n = el(k === "bio" ? "textarea" : "input", {
          maxlength: max,
          name: k,
        }),
        error = el("small", { class: "error" }),
        counter = el("small", { class: "hint" });
      n.value = p[k];
      const validate = () => {
        const msg =
          k === "name"
            ? fullName(n.value)
            : k === "portfolio"
              ? url(n.value)
              : "";
        error.textContent = msg;
        n.setAttribute("aria-invalid", String(!!msg));
        return !msg;
      };
      function count() {
        counter.textContent = n.value.length + "/" + max;
      }
      count();
      n.addEventListener("input", () => {
        p[k] = n.value.trim();
        count();
        validate();
        update();
      });
      fields.append(el("div", {}, formField(label, n), counter, error));
      checks.push([n, validate]);
    }
    const tags = el("div", { class: "tags" });
    function paint() {
      tags.replaceChildren(
        ...p.skills.map((s) =>
          edit
            ? button(
                s + " ×",
                () => {
                  p.skills = p.skills.filter((x) => x !== s);
                  paint();
                  update();
                },
                "skill-tag",
                { "aria-label": "Remove " + s },
              )
            : el("span", { class: "pill" }, s),
        ),
      );
    }
    paint();
    fields.append(el("strong", {}, "Technical skills"), tags);
    if (edit) {
      const input = el("input", {
          maxlength: 40,
          "aria-label": "New skill",
          placeholder: "Add a skill",
        }),
        err = el("small", { class: "error" });
      const add = () => {
        const s = input.value.trim();
        if (!s || p.skills.some((x) => x.toLowerCase() === s.toLowerCase())) {
          err.textContent = "Enter a new, non-duplicate skill.";
          return;
        }
        err.textContent = "";
        p.skills.push(s);
        input.value = "";
        paint();
        update();
      };
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          add();
        }
      });
      fields.append(
        el("div", { class: "toolbar" }, input, button("Add skill", add)),
        err,
      );
    }
    root.replaceChildren(
      heading(
        "CANDIDATE IDENTITY",
        "Your profile",
        "Personal details stay in this open tab. Use fictional information.",
      ),
      el(
        "div",
        { class: "panel" },
        el(
          "div",
          { class: "profile-head" },
          el(
            "div",
            { class: "avatar" },
            p.name
              ? p.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")
              : icon("person"),
          ),
          el("div", {}, percent, meter),
        ),
        fields,
        el(
          "div",
          { class: "actions" },
          edit
            ? [
                button("Cancel", () => draw()),
                button(
                  "Save profile",
                  () => {
                    const bad = checks.filter(([, v]) => !v());
                    if (bad.length) {
                      bad[0][0].focus();
                      return;
                    }
                    setProfile(p);
                    toast("Profile saved for this tab");
                    draw();
                  },
                  "primary",
                ),
              ]
            : button("Edit profile", () => draw(true), "primary"),
        ),
      ),
    );
  }
  draw();
  return workspace(root);
}
