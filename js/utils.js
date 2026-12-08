export function el(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on") && typeof v === "function")
      n.addEventListener(k.slice(2), v);
    else if (k === "dataset") Object.assign(n.dataset, v);
    else n.setAttribute(k, v === true ? "" : String(v));
  }
  n.append(
    ...children
      .flat(Infinity)
      .filter((c) => c !== null && c !== undefined && c !== false),
  );
  return n;
}
export const icon = (name) =>
  el("i", { class: "bi bi-" + name, "aria-hidden": "true" });
export const link = (label, href, cls = "") =>
  el("a", { href, class: cls }, label);
export const button = (label, fn, cls = "btn-secondary", attrs = {}) =>
  el("button", { type: "button", class: cls, onclick: fn, ...attrs }, label);
export const mark = () =>
  el(
    "span",
    { class: "brand" },
    el("img", {
      src: new URL("../assets/icons/mark.svg", import.meta.url).href,
      alt: "",
      width: 32,
      height: 32,
    }),
    "HIRE",
  );
export const eyebrow = (s) =>
  el("div", { class: "eyebrow" }, el("span", { class: "short-line" }), s);
export const heading = (k, title, desc) =>
  el(
    "div",
    { class: "page-heading" },
    eyebrow(k),
    el("h1", {}, title),
    desc && el("p", {}, desc),
  );
export const money = (j) => "₹" + j.min + "–" + j.max + " LPA";
export const dateText = (s) =>
  new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function empty(title, desc, action) {
  return el(
    "div",
    { class: "empty" },
    icon("inbox"),
    el("h3", {}, title),
    el("p", {}, desc),
    action,
  );
}
export const select = (label, options, value = "", attrs = {}) =>
  el(
    "select",
    { "aria-label": label, ...attrs },
    options.map((o) => {
      const [v, t] = Array.isArray(o) ? o : [o, o];
      return el("option", { value: v, selected: v === value }, t);
    }),
  );
export const formField = (label, input) =>
  el("label", { class: "field" }, el("span", {}, label), input);
export const debounce = (fn, ms = 200) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};
export const uniqueId = () => crypto.randomUUID();
