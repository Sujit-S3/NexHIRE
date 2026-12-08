import { state, expire } from "./state.js";
const routes = [];
let outlet,
  after,
  cleanup,
  serial = 0;
export function route(path, title, view, locked = false) {
  routes.push({ path, title, view, locked });
}
export function go(path, replace = false) {
  const u = new URL(path, location.origin);
  if (u.origin !== location.origin) return;
  history[replace ? "replaceState" : "pushState"](
    {},
    "",
    u.pathname + u.search + u.hash,
  );
  render();
}
export async function render() {
  const ticket = ++serial;
  cleanup?.();
  cleanup = null;
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  expire();
  const r =
    routes.find((r) => r.path === location.pathname) ||
    routes.find(
      (r) =>
        r.path.includes("/:") &&
        location.pathname.split("/").length === 3 &&
        r.path.split("/")[1] === location.pathname.split("/")[1] &&
        location.pathname.split("/")[2],
    ) ||
    routes.find((r) => r.path === "/404");
  if (r.locked && !state.session) {
    go(
      "/login?next=" + encodeURIComponent(location.pathname + location.search),
      true,
    );
    return;
  }
  document.title = r.title + " · HIRE";
  after();
  outlet.classList.add("loading");
  outlet.setAttribute("aria-busy", "true");
  const timer = setTimeout(() => {
    if (ticket !== serial) return;
    const skeleton = document.createElement("div");
    skeleton.className = "shell skeleton";
    skeleton.setAttribute("aria-label", "Loading page");
    outlet.replaceChildren(skeleton);
  }, 100);
  try {
    const result = await r.view({
      id: location.pathname.split("/")[2],
      params: new URLSearchParams(location.search),
    });
    if (ticket !== serial) {
      result?.destroy?.();
      return;
    }
    outlet.replaceChildren(result.node || result);
    cleanup = result.destroy;
    outlet.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } finally {
    clearTimeout(timer);
    if (ticket === serial) {
      outlet.classList.remove("loading");
      outlet.removeAttribute("aria-busy");
    }
  }
}
export function initRouter(main, callback) {
  outlet = main;
  after = callback;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (
      !a ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      a.target ||
      a.hasAttribute("download") ||
      a.origin !== location.origin ||
      a.getAttribute("href").startsWith("#")
    )
      return;
    e.preventDefault();
    go(a.pathname + a.search + a.hash);
  });
  window.addEventListener("popstate", render);
  render();
}
export function destination() {
  const p = new URLSearchParams(location.search).get("next");
  return p &&
    /^\/(?:apply\/role-\d+|jobs(?:\/role-\d+)?|saved|applications|profile|dashboard|settings)(?:\?[^#]*)?$/.test(
      p,
    )
    ? p
    : "/dashboard";
}
