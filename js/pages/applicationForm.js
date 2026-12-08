import { el, link, button, select, heading } from "../utils.js";
import { field } from "../components/fields.js";
import { modal } from "../components/modal.js";
import { toast } from "../components/toast.js";
import { byId } from "../data/jobs.js";
import { state, apply, draftFor, keepDraft, clearDraft } from "../state.js";
import { go } from "../router.js";
import * as v from "../validation.js";
import { notFound } from "./notFound.js";
const stages = ["Personal", "Education", "Professional", "Review"];
export function applicationForm({ id }) {
  const job = byId(id);
  if (!job) return notFound();
  if (state.applications.some((a) => a.job === id))
    return el(
      "section",
      { class: "shell inner-page" },
      heading(
        "APPLICATION",
        "Already applied",
        job.title + " · " + job.company.name,
      ),
      link("Track application", "/applications", "primary"),
    );
  const d = {
    step: 0,
    name: state.profile.name || "",
    email: "",
    mobile: "",
    location: "",
    qualification: "",
    university: "",
    year: "",
    scale: "CGPA",
    grade: "",
    experience: "",
    skills: [],
    salary: "",
    portfolio: "",
    github: "",
    linkedin: "",
    employer: "",
    file: null,
    consent: false,
    ...draftFor(id),
  };
  const body = el("div", {}),
    progress = el("ol", { class: "steps" }),
    form = el("form", { class: "panel form-stack", novalidate: true }, body),
    root = el(
      "section",
      { class: "form-page" },
      link("‹ Job details", "/jobs/" + id, "back"),
      heading(
        "JOB APPLICATION",
        job.title,
        job.company.name + " · " + job.location,
      ),
      progress,
      form,
    );
  const persist = () => keepDraft(id, { ...d, skills: [...d.skills] });
  let controls = [];
  function row(k, label, type, rule, attrs = {}, options) {
    let item = field(label, k, type, attrs);
    if (options) {
      const input = select(label, options, d[k], {
        id: item.input.id,
        name: k,
        "aria-describedby": item.error.id,
      });
      item.input.replaceWith(input);
      item.input = input;
    } else item.input.value = d[k] ?? "";
    const input = item.input;
    function check(show = true) {
      const msg = rule(d[k]);
      item.error.textContent = show ? msg : "";
      input.classList.toggle("invalid", !!msg && show);
      input.setAttribute("aria-invalid", String(!!msg && show));
      return !msg;
    }
    input.addEventListener("input", () => {
      d[k] = input.value;
      persist();
      check();
      if (k === "scale") {
        d.grade = "";
        draw();
      }
      if (k === "experience") updateEmployer();
    });
    input.addEventListener("blur", () => {
      if (k === "mobile" && !v.phone(d[k])) {
        input.value = d[k] = v.normalizePhone(d[k]);
        persist();
      }
      check();
    });
    controls.push({ input, check });
    return item.wrap;
  }
  let employer;
  function updateEmployer() {
    if (employer) employer.hidden = Number(d.experience) <= 0;
  }
  function validateStep() {
    let first;
    for (const c of controls) if (!c.check() && !first) first = c.input;
    if (first) first.focus();
    return !first;
  }
  function validateData() {
    const groups = [
      [
        v.fullName(d.name),
        v.email(d.email),
        v.phone(d.mobile),
        v.required(d.location),
      ],
      [
        v.required(d.qualification),
        v.required(d.university),
        yearRule(d.year),
        v.range(d.grade, 0, d.scale === "CGPA" ? 10 : 100),
      ],
      [
        v.range(d.experience, 0, 50),
        Number(d.experience) > 0 ? v.required(d.employer) : "",
        d.skills.length ? "" : "Add a skill.",
        v.range(d.salary, 0.1, 500),
        v.url(d.portfolio),
        v.url(d.github, "github.com"),
        v.url(d.linkedin, "linkedin.com"),
        v.resume(d.file),
      ],
    ];
    return groups.findIndex((g) => g.some(Boolean));
  }
  const yearRule = (x) =>
    v.range(
      x,
      new Date().getFullYear() - 65,
      new Date().getFullYear() + 6,
      true,
    ) ||
    (Number(d.experience) > 0 && Number(x) > new Date().getFullYear()
      ? "Professional experience requires a completed graduation year."
      : "");
  function skillEditor() {
    const wrap = field("Technical skills", "skill", "text", {
        maxlength: 40,
        placeholder: "Add a skill",
      }),
      tags = el("div", { class: "tags" });
    function refresh() {
      tags.replaceChildren(
        ...d.skills.map((s) =>
          button(
            [s, " ×"],
            () => {
              d.skills = d.skills.filter((x) => x !== s);
              persist();
              refresh();
            },
            "skill-tag",
            { "aria-label": "Remove " + s },
          ),
        ),
      );
    }
    function add() {
      const s = wrap.input.value.trim();
      if (!s || d.skills.some((x) => x.toLowerCase() === s.toLowerCase())) {
        wrap.feedback("Enter a new skill.");
        return;
      }
      d.skills.push(s);
      wrap.input.value = "";
      wrap.feedback("");
      persist();
      refresh();
    }
    wrap.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        add();
      }
    });
    refresh();
    controls.push({
      input: wrap.input,
      check: () => {
        const msg = d.skills.length ? "" : "Add at least one skill.";
        wrap.feedback(msg);
        return !msg;
      },
    });
    return el("div", {}, wrap.wrap, button("Add skill", add), tags);
  }
  function fileControl() {
    const f = field("Resume · PDF or DOCX, up to 5 MB", "resume", "file", {
        accept: ".pdf,.docx",
      }),
      meta = el(
        "small",
        { class: "hint" },
        d.file
          ? d.file.name + " · " + Math.ceil(d.file.size / 1024) + " KB selected"
          : "File metadata stays in this tab.",
      );
    f.input.addEventListener("change", () => {
      const file = f.input.files[0];
      d.file = file
        ? { name: file.name, type: file.type, size: file.size }
        : null;
      persist();
      meta.textContent = file
        ? file.name + " · " + Math.ceil(file.size / 1024) + " KB"
        : "";
      f.feedback(v.resume(d.file));
    });
    controls.push({
      input: f.input,
      check: () => {
        const m = v.resume(d.file);
        f.feedback(m);
        return !m;
      },
    });
    return el("div", {}, f.wrap, meta);
  }
  function review() {
    const groups = [
      [
        ["Full name", d.name],
        ["Email", d.email],
        ["Mobile", d.mobile],
        ["Location", d.location],
      ],
      [
        ["Qualification", d.qualification],
        ["University", d.university],
        ["Graduation year", d.year],
        [d.scale, d.grade],
      ],
      [
        ["Experience", d.experience + " years"],
        ["Employer", Number(d.experience) > 0 ? d.employer : ""],
        ["Skills", d.skills.join(", ")],
        ["Expected salary", "₹" + d.salary + " LPA"],
        ["Portfolio", d.portfolio],
        ["GitHub", d.github],
        ["LinkedIn", d.linkedin],
        ["Resume", d.file?.name],
      ],
    ];
    return groups.map((g, i) =>
      el(
        "section",
        { class: "review-group" },
        el(
          "div",
          { class: "section-heading" },
          el("h3", {}, stages[i]),
          button(
            "Edit",
            () => {
              d.step = i;
              draw();
            },
            "text-btn",
            { "aria-label": "Edit " + stages[i] },
          ),
        ),
        el(
          "dl",
          {},
          g
            .filter(([, val]) => val)
            .map(([k, val]) =>
              el("div", {}, el("dt", {}, k), el("dd", {}, val)),
            ),
        ),
      ),
    );
  }
  function draw() {
    persist();
    controls = [];
    employer = null;
    progress.replaceChildren(
      ...stages.map((s, i) =>
        el(
          "li",
          {
            class: i <= d.step ? "done" : "",
            "aria-current": i === d.step ? "step" : null,
          },
          el("b", {}, String(i + 1)),
          s,
        ),
      ),
    );
    let fields;
    if (d.step === 0) {
      fields = [
        row("name", "Full name", "text", v.fullName, { maxlength: 100 }),
        row("email", "Email address", "email", v.email),
        row("mobile", "Mobile number", "tel", v.phone),
        row("location", "Location", "text", v.required, { maxlength: 80 }),
      ];
      const count = el(
        "small",
        { class: "hint" },
        d.location.length + "/80 characters",
      );
      fields[3]
        .querySelector("input")
        .addEventListener(
          "input",
          () => (count.textContent = d.location.length + "/80 characters"),
        );
      fields[3].append(count);
    }
    if (d.step === 1)
      fields = [
        row("qualification", "Qualification", "text", v.required, {}, [
          ["", "Select qualification"],
          "Diploma",
          "Bachelor’s",
          "Master’s",
          "Doctorate",
          "Other",
        ]),
        row("university", "University or institution", "text", v.required, {
          maxlength: 120,
        }),
        row("year", "Graduation year", "number", yearRule),
        row("scale", "Grade format", "text", v.required, {}, [
          "CGPA",
          "Percentage",
        ]),
        row(
          "grade",
          d.scale,
          "number",
          (x) => v.range(x, 0, d.scale === "CGPA" ? 10 : 100),
          { step: "any" },
        ),
      ];
    if (d.step === 2) {
      const exp = row(
        "experience",
        "Experience in years",
        "number",
        (x) => v.range(x, 0, 50),
        { step: "any" },
      );
      employer = row(
        "employer",
        "Current or last employer",
        "text",
        (x) => (Number(d.experience) > 0 ? v.required(x) : ""),
        { maxlength: 100 },
      );
      updateEmployer();
      fields = [
        exp,
        employer,
        skillEditor(),
        row(
          "salary",
          "Expected annual salary (₹ LPA)",
          "number",
          (x) => v.range(x, 0.1, 500),
          { step: "any" },
        ),
        row("portfolio", "Portfolio URL (optional)", "url", (x) => v.url(x)),
        row("github", "GitHub URL (optional)", "url", (x) =>
          v.url(x, "github.com"),
        ),
        row("linkedin", "LinkedIn URL (optional)", "url", (x) =>
          v.url(x, "linkedin.com"),
        ),
        fileControl(),
      ];
    }
    if (d.step === 3) {
      const consent = el("input", {
          type: "checkbox",
          checked: d.consent,
          onchange: (e) => {
            d.consent = e.target.checked;
            persist();
          },
        }),
        error = el("small", { class: "error" });
      controls.push({
        input: consent,
        check: () => {
          error.textContent = d.consent ? "" : "Consent is required.";
          return d.consent;
        },
      });
      fields = [
        ...review(),
        el(
          "label",
          { class: "check" },
          consent,
          "I declare this fictional information is accurate and consent to submit this demo application.",
        ),
        error,
      ];
    }
    body.replaceChildren(
      el("small", { class: "eyebrow" }, "STEP " + (d.step + 1) + " OF 4"),
      el(
        "h2",
        { tabindex: -1 },
        stages[d.step] + (d.step < 3 ? " information" : " application"),
      ),
      el("div", { class: "form-stack" }, fields),
      el(
        "div",
        { class: "actions" },
        d.step > 0 &&
          button("Previous", () => {
            d.step--;
            draw();
          }),
        el(
          "button",
          { class: "primary", type: "submit" },
          d.step === 3 ? "Submit application" : "Continue",
        ),
      ),
    );
    if (root.isConnected) body.querySelector("h2").focus();
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    if (d.step < 3) {
      d.step++;
      draw();
      return;
    }
    const invalid = validateData();
    if (invalid >= 0) {
      d.step = invalid;
      draw();
      validateStep();
      return;
    }
    modal(
      "Submit this application?",
      el(
        "p",
        {},
        "Submit your demo application for " +
          job.title +
          " at " +
          job.company.name +
          "?",
      ),
      [
        ["Keep editing", null, "btn-secondary"],
        [
          "Confirm submission",
          () => {
            if (apply(id)) {
              clearDraft(id);
              toast("Application submitted");
            }
            go("/applications");
          },
          "primary",
        ],
      ],
    );
  });
  draw();
  return root;
}
