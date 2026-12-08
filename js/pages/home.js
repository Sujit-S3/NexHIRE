import { el, icon, link, eyebrow } from "../utils.js";
import { companies } from "../data/companies.js";
import { jobs, categories } from "../data/jobs.js";
import { cards } from "../components/jobCard.js";
import { go } from "../router.js";
import { locationPicker } from "../components/locationPicker.js";
export function home() {
  const q = el("input", {
      type: "search",
      placeholder: "Job title, keyword, or company",
      "aria-label": "Job title, keyword, or company",
    }),
    loc = locationPicker();
  const search = el(
    "form",
    {
      class: "hero-search",
      onsubmit: (e) => {
        e.preventDefault();
        go("/jobs?" + new URLSearchParams({ q: q.value, location: loc.value }));
      },
    },
    el("label", { class: "search-key" }, icon("search"), q),
    loc.node,
    el("button", { type: "submit", class: "primary" }, "Search jobs"),
  );
  const hero = el(
    "section",
    { class: "hero" },
    el(
      "div",
      { class: "shell hero-inner" },
      el(
        "div",
        { class: "hero-copy" },
        el(
          "div",
          { class: "hero-kicker" },
          el("span", { class: "pulse-dot" }),
          "CAREER DISCOVERY PLATFORM",
        ),
        el(
          "h1",
          {},
          "Your Skills.",
          el("br", {}),
          el("span", {}, "Your Future."),
          el("br", {}),
          "Your Opportunity.",
        ),
        el(
          "p",
          {},
          "Discover meaningful work with teams that value what you bring.",
        ),
        search,
        el(
          "div",
          { class: "popular" },
          el("strong", {}, "Popular searches"),
          ["Design", "Engineering", "Remote"].map((t) =>
            link(t, "/jobs?" + (t === "Remote" ? "mode=" : "category=") + t),
          ),
        ),
      ),
    ),
  );
  const partners = el(
    "section",
    { id: "companies", class: "company-strip" },
    el(
      "div",
      { class: "shell partners" },
      el(
        "span",
        { class: "partner-label" },
        "FEATURED",
        el("br", {}),
        "COMPANIES",
      ),
      companies
        .slice(0, 5)
        .map((c) =>
          link([icon(c.icon), c.name], "/jobs?q=" + c.name, "partner"),
        ),
    ),
  );
  const featured = el(
    "section",
    { class: "shell home-section" },
    eyebrow("THE OPPORTUNITY BOARD"),
    el(
      "div",
      { class: "section-heading" },
      el(
        "div",
        {},
        el("h2", {}, "Featured opportunities"),
        el("p", {}, "A curated selection of roles from teams worth exploring."),
      ),
      link(["View all jobs ", icon("arrow-up-right")], "/jobs", "outline-link"),
    ),
    cards(jobs.slice(0, 3)),
  );
  const categoryIcons = [
    "palette",
    "code-slash",
    "box-seam",
    "gear",
    "bank",
    "bar-chart",
    "megaphone",
  ];
  return {
    destroy: loc.destroy,
    node: el(
      "div",
      {},
      hero,
      partners,
      featured,
      el(
        "section",
        { class: "shell home-section compact" },
        eyebrow("EXPLORE BY SPECIALTY"),
        el("h2", {}, "Popular categories"),
        el(
          "div",
          { class: "category-grid" },
          categories.map((c, i) =>
            link(
              [
                icon(categoryIcons[i]),
                el("strong", {}, c),
                el(
                  "small",
                  {},
                  jobs.filter((j) => j.category === c).length + " roles",
                ),
              ],
              "/jobs?category=" + c,
              "category",
            ),
          ),
        ),
      ),
      el(
        "section",
        { class: "soft-section", id: "how-it-works" },
        el(
          "div",
          { class: "shell home-section" },
          eyebrow("HOW IT WORKS"),
          el("h2", {}, "From discovery to application"),
          el(
            "div",
            { class: "card-grid" },
            [
              [
                "search",
                "Discover a role",
                "Search 32 opportunities from eight fictional companies.",
              ],
              [
                "bookmark",
                "Build your shortlist",
                "Save roles that match your skills and goals.",
              ],
              [
                "send",
                "Apply and track",
                "Review your application and follow its progress in one place.",
              ],
            ].map(([i, t, d]) =>
              el(
                "article",
                { class: "panel" },
                icon(i),
                el("h3", {}, t),
                el("p", {}, d),
              ),
            ),
          ),
        ),
      ),
      el(
        "section",
        { class: "shell home-section" },
        eyebrow("CANDIDATE STORIES"),
        el("h2", {}, "A candidate’s perspective"),
        el(
          "blockquote",
          {},
          "“Saving roles side by side helped me work out which team I wanted to join.”",
          el("cite", {}, "Ananya Rao · Fictional demo testimonial"),
        ),
        el(
          "blockquote",
          {},
          "Seeing my application timeline in one place made it easier to plan my next step.",
          el("cite", {}, "Dev Mehta · Fictional demo testimonial"),
        ),
        el(
          "div",
          { class: "cta" },
          el(
            "div",
            {},
            el("h2", {}, "Find your next opportunity"),
            el(
              "p",
              {},
              jobs.length +
                " open roles · " +
                companies.length +
                " companies · " +
                categories.length +
                " specialties",
            ),
          ),
          link("Explore jobs", "/jobs", "primary"),
        ),
      ),
    ),
  };
}
