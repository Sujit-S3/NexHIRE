import { startSession } from "./state.js";
export const demoEmail = "candidate@hire.example";
const accounts = new Map(),
  key = (e) => e.trim().toLowerCase();
async function digest(p, salt) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(salt + p),
  );
  return Array.from(new Uint8Array(bytes)).join(".");
}
export const exists = (e) => key(e) === demoEmail || accounts.has(key(e));
export async function registerAccount(e, p) {
  if (exists(e)) return false;
  const id = crypto.randomUUID(),
    hash = await digest(p, id);
  if (exists(e)) return false;
  accounts.set(key(e), { id, hash });
  startSession(id);
  return true;
}
export async function loginAccount(e, p, remember) {
  if (key(e) === demoEmail && p === "Explore-Hire!27") {
    startSession("demo", remember);
    return true;
  }
  const a = accounts.get(key(e));
  if (a && a.hash === (await digest(p, a.id))) {
    startSession(a.id, remember);
    return true;
  }
  return false;
}
