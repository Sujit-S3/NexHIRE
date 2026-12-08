import { read, write, drop } from "./storage.js";
import { jobs, byId } from "./data/jobs.js";
export const statuses = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Accepted",
  "Rejected",
  "Withdrawn",
];
const events = new EventTarget(),
  profiles = new Map(),
  drafts = new Map();
const defaultProfile = () => ({
  name: "",
  headline: "",
  bio: "",
  education: "",
  skills: [],
  experience: "",
  portfolio: "",
});
const fresh = () => ({ saved: [], applications: [], notifications: [] });
const validSession = (s) =>
  s &&
  typeof s.id === "string" &&
  Number.isFinite(s.until) &&
  s.until > Date.now();
const restored = [
  read("session", null, "sessionStorage"),
  read("session", null),
].find(validSession);
export const state = {
  jobs,
  session: restored || null,
  theme: read("theme", "light") === "dark" ? "dark" : "light",
  profile: defaultProfile(),
  ...fresh(),
  preferences: {},
};
const emit = (type) =>
  events.dispatchEvent(new CustomEvent("change", { detail: type }));
export const subscribe = (fn) => {
  const listener = (e) => fn(e.detail);
  events.addEventListener("change", listener);
  return () => events.removeEventListener("change", listener);
};
function restore() {
  const id = state.session?.id,
    raw = id ? read("account." + id, {}) : {};
  state.saved = Array.isArray(raw?.saved)
    ? [...new Set(raw.saved.filter(byId))]
    : [];
  state.applications = Array.isArray(raw?.applications)
    ? raw.applications.filter(
        (a) =>
          a &&
          byId(a.job) &&
          statuses.includes(a.status) &&
          Array.isArray(a.timeline) &&
          a.timeline.length &&
          a.timeline.every(
            (e) =>
              e &&
              statuses.includes(e.status) &&
              Number.isFinite(Date.parse(e.at)),
          ),
      )
    : [];
  state.notifications = Array.isArray(raw?.notifications)
    ? raw.notifications.filter((n) => typeof n === "string").slice(0, 20)
    : [];
  state.profile = profiles.get(id) || defaultProfile();
  const prefs = read("preferences", {});
  state.preferences =
    prefs && typeof prefs === "object" && !Array.isArray(prefs)
      ? Object.fromEntries(
          Object.entries(prefs).filter(
            ([k, v]) =>
              [
                "location",
                "category",
                "level",
                "mode",
                "type",
                "salary",
                "sort",
              ].includes(k) && typeof v === "string",
          ),
        )
      : {};
}
restore();
function save(type) {
  if (state.session)
    write("account." + state.session.id, {
      saved: state.saved,
      applications: state.applications,
      notifications: state.notifications,
    });
  emit(type);
}
export function endSession() {
  const id = state.session?.id;
  profiles.delete(id);
  drafts.clear();
  state.session = null;
  drop("session");
  drop("session", "sessionStorage");
  restore();
  emit("session");
}
export function startSession(id, remember = false) {
  endSession();
  state.session = {
    id,
    until: Date.now() + (remember ? 7 * 86400000 : 1800000),
  };
  write("session", state.session, remember ? "localStorage" : "sessionStorage");
  restore();
  emit("session");
}
export function expire() {
  if (state.session && !validSession(state.session)) {
    endSession();
    return true;
  }
  return false;
}
export function toggleSave(id) {
  if (!state.session || !byId(id)) return;
  state.saved = state.saved.includes(id)
    ? state.saved.filter((x) => x !== id)
    : [...state.saved, id];
  save("saved");
}
export function apply(id) {
  if (
    !state.session ||
    !byId(id) ||
    state.applications.some((a) => a.job === id)
  )
    return false;
  const event = { status: "Submitted", at: new Date().toISOString() };
  state.applications.unshift({
    job: id,
    status: event.status,
    timeline: [event],
  });
  state.notifications.unshift("Application submitted · " + byId(id).title);
  save("applications");
  return true;
}
export function changeStatus(id, status) {
  const a = state.applications.find((x) => x.job === id);
  if (
    !a ||
    a.status === "Withdrawn" ||
    !statuses.includes(status) ||
    status === a.status
  )
    return;
  a.status = status;
  a.timeline.push({ status, at: new Date().toISOString() });
  state.notifications.unshift(status + " · " + byId(id).title);
  state.notifications.length = Math.min(20, state.notifications.length);
  save("applications");
}
export function clearNotifications() {
  state.notifications = [];
  save("notifications");
}
export function setTheme(t) {
  state.theme = t === "dark" ? "dark" : "light";
  write("theme", state.theme);
  emit("theme");
}
export function setProfile(p) {
  state.profile = p;
  profiles.set(state.session.id, p);
  emit("profile");
}
export const completion = (p) =>
  Math.round((Object.values(p).filter((v) => v.length > 0).length / 7) * 100);
export function setPrefs(p) {
  state.preferences = p;
  const { q: _query, ...safe } = p;
  write("preferences", safe);
}
export const draftFor = (id) => drafts.get(id) || {};
export const keepDraft = (id, d) => drafts.set(id, d);
export const clearDraft = (id) => drafts.delete(id);
export function reset() {
  if (state.session) {
    drop("account." + state.session.id);
    profiles.delete(state.session.id);
  }
  drafts.clear();
  drop("preferences");
  restore();
  setTheme("light");
  emit("reset");
}
