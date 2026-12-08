import { el, icon, mark, link, button } from "../utils.js";
import { state, setTheme, clearNotifications } from "../state.js";
import { modal } from "./modal.js";
export function navbar() {
  const navItems = [
    ["Discover", "/"],
    ["Find jobs", "/jobs"],
    ["Companies", "/#companies"],
    ["How it works", "/#how-it-works"],
  ];
  const nav = el(
    "nav",
    { "aria-label": "Primary", class: "nav-links" },
    navItems.map(([t, h]) =>
      link(t, h, location.pathname + location.hash === h ? "active" : ""),
    ),
  );
  const menu = button(
    icon("list"),
    () => {
      const open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
    },
    "icon-btn mobile-menu",
    { "aria-label": "Navigation menu", "aria-expanded": "false" },
  );
  return el(
    "div",
    { class: "shell topbar" },
    link(mark(), "/", "logo-link"),
    nav,
    el(
      "div",
      { class: "nav-actions" },
      button(
        icon(state.theme === "dark" ? "sun" : "moon-stars"),
        () => setTheme(state.theme === "dark" ? "light" : "dark"),
        "icon-btn theme-btn",
        {
          "aria-label":
            "Switch to " +
            (state.theme === "dark" ? "light" : "dark") +
            " theme",
        },
      ),
      state.session
        ? button(
            [
              icon("bell"),
              state.notifications.length
                ? el("span", { class: "count" }, state.notifications.length)
                : null,
            ],
            () =>
              modal(
                "Notifications",
                el(
                  "div",
                  {},
                  state.notifications.length
                    ? state.notifications.map((s) => el("p", {}, s))
                    : el("p", {}, "You’re all caught up."),
                ),
                [["Mark all as read", clearNotifications, "primary"]],
              ),
            "icon-btn",
            {
              "aria-label":
                "Notifications, " + state.notifications.length + " unread",
            },
          )
        : link("Sign in", "/login", "sign-link"),
      link(
        state.session ? "Workspace" : "Get started",
        state.session ? "/dashboard" : "/register",
        "primary nav-cta",
      ),
      menu,
    ),
  );
}
export function footer() {
  return el(
    "div",
    { class: "shell footer-inner" },
    link(mark(), "/"),
    el("span", {}, "Developed for Cognifyz Technologies · Task 4"),
    link("Browse jobs", "/jobs"),
  );
}
