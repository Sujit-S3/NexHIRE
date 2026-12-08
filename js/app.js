import "bootstrap/dist/css/bootstrap-reboot.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "../css/themes.css";
import "../css/style.css";
import "../css/components.css";
import "../css/responsive.css";
import "../css/animations.css";
import { route, initRouter, go } from "./router.js";
import { state, subscribe, expire } from "./state.js";
import { navbar, footer } from "./components/navbar.js";
import { toast } from "./components/toast.js";
import { home } from "./pages/home.js";
import { login } from "./pages/login.js";
import { register } from "./pages/register.js";
import { discovery } from "./pages/jobs.js";
import { details } from "./pages/jobDetails.js";
import { dashboard } from "./pages/dashboard.js";
import { applicationForm } from "./pages/applicationForm.js";
import { saved } from "./pages/savedJobs.js";
import { applications } from "./pages/applications.js";
import { profile } from "./pages/profile.js";
import { settings } from "./pages/settings.js";
import { notFound } from "./pages/notFound.js";
for (const def of [
  ["/", "Discover", home],
  ["/login", "Sign in", login],
  ["/register", "Create account", register],
  ["/dashboard", "Dashboard", dashboard, true],
  ["/jobs", "Find jobs", discovery],
  ["/jobs/:id", "Job details", details],
  ["/apply/:id", "Apply", applicationForm, true],
  ["/saved", "Saved jobs", saved, true],
  ["/applications", "Applications", applications, true],
  ["/profile", "Profile", profile, true],
  ["/settings", "Settings", settings, true],
  ["/404", "Page not found", notFound],
])
  route(...def);
function chrome() {
  document.documentElement.dataset.theme = state.theme;
  const h = document.querySelector("#header");
  const focused = h.contains(document.activeElement)
    ? document.activeElement.getAttribute("aria-label")
    : null;
  h.replaceChildren(navbar());
  if (focused?.startsWith("Switch to")) h.querySelector(".theme-btn").focus();
}
document.querySelector("#footer").append(footer());
subscribe((t) => {
  if (
    ["session", "theme", "applications", "notifications", "reset"].includes(t)
  )
    chrome();
});
initRouter(document.querySelector("#main"), chrome);
function checkExpiry() {
  if (expire()) {
    go("/login?next=" + encodeURIComponent(location.pathname), true);
    toast("Your demo session has expired");
  }
}
setInterval(checkExpiry, 1000);
window.addEventListener("focus", checkExpiry);
