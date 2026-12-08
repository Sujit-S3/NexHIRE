import { companies } from "./companies.js";
const teams = [
  [
    "Design",
    "Product Designer",
    "Senior UI Designer",
    "UX Researcher",
    "Brand Designer",
    "Figma",
    "Prototyping",
  ],
  [
    "Engineering",
    "Frontend Engineer",
    "Platform Engineer",
    "Software Engineer",
    "QA Engineer",
    "JavaScript",
    "TypeScript",
  ],
  [
    "Product",
    "Product Manager",
    "Product Analyst",
    "Associate Product Manager",
    "Product Lead",
    "Roadmaps",
    "Research",
  ],
  [
    "Operations",
    "Operations Analyst",
    "Program Manager",
    "People Operations Lead",
    "Project Coordinator",
    "Planning",
    "Excel",
  ],
  [
    "Finance",
    "Financial Analyst",
    "Risk Associate",
    "Investment Analyst",
    "Finance Manager",
    "Forecasting",
    "Modeling",
  ],
  [
    "Data",
    "Data Scientist",
    "Data Analyst",
    "Analytics Engineer",
    "BI Developer",
    "SQL",
    "Python",
  ],
  [
    "Marketing",
    "Growth Marketer",
    "Content Strategist",
    "SEO Specialist",
    "Community Manager",
    "Analytics",
    "Strategy",
  ],
  [
    "Engineering",
    "Backend Developer",
    "Cloud Engineer",
    "Full Stack Developer",
    "Developer Advocate",
    "Node.js",
    "Cloud",
  ],
];
export const locations = [
  "Bengaluru",
  "Mumbai",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Delhi",
];
export const jobs = Array.from({ length: 32 }, (_, i) => {
  const c = i % 8,
    t = teams[c],
    v = Math.floor(i / 8),
    company = companies[c],
    min = 6 + ((i * 3) % 21),
    days = i % 14;
  const date = new Date();
  date.setDate(date.getDate() - days);
  const end = new Date(date);
  end.setDate(end.getDate() + 35);
  return {
    id: "role-" + (i + 1),
    title: t[1 + v],
    company,
    category: t[0],
    skills: t.slice(5),
    location: locations[(i + v) % 6],
    mode: ["Remote", "Hybrid", "On-site"][i % 3],
    type: i % 9 === 8 ? "Internship" : i % 7 === 6 ? "Part-time" : "Full-time",
    level: ["Mid-level", "Senior", "Entry-level"][i % 3],
    min,
    max: min + 6,
    posted: date.toISOString().slice(0, 10),
    deadline: end.toISOString().slice(0, 10),
    days,
    description:
      "Join " +
      company.name +
      "’s " +
      company.industry.toLowerCase() +
      " team as a " +
      t[1 + v] +
      ". Work closely with colleagues across design, engineering and operations, own well-defined projects and share what you learn with the wider team.",
    benefits: ["Flexible hours", "Learning allowance", "Paid time off"],
  };
});
export const categories = [...new Set(jobs.map((j) => j.category))];
export const byId = (id) => jobs.find((j) => j.id === id);
export function filterJobs(list, f = {}) {
  const query = (f.q || "").trim().toLowerCase();
  const score = (j) =>
    [j.title, j.company.name, ...j.skills, j.category].reduce(
      (s, v, i) =>
        s + (v.toLowerCase().includes(query) ? (i === 0 ? 4 : 1) : 0),
      0,
    );
  return list
    .filter(
      (j) =>
        (!query || score(j)) &&
        ["location", "level", "mode", "type", "category"].every(
          (k) => !f[k] || j[k] === f[k],
        ) &&
        (!f.salary || j.min >= Number(f.salary)),
    )
    .sort((a, b) =>
      f.sort === "salary"
        ? b.max - a.max
        : f.sort === "date"
          ? a.days - b.days
          : score(b) - score(a),
    );
}
