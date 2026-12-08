const letters = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;
export function fullName(v) {
  return [...v.trim()].length >= 2 && letters.test(v.trim())
    ? ""
    : "Enter a name with at least two letters. Spaces, hyphens and apostrophes are welcome.";
}
export function email(v) {
  return /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(v.trim())
    ? ""
    : "Enter a valid email address.";
}
export function phone(v) {
  return /^(?:\+91[ -]?)?[6-9]\d{9}$/.test(v.trim())
    ? ""
    : "Enter a 10-digit Indian mobile starting with 6–9, optionally prefixed by +91.";
}
export const normalizePhone = (v) => "+91" + v.trim().slice(-10);
export function birth(v, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "Choose a valid date of birth.";
  const [y, m, d] = v.split("-").map(Number),
    dt = new Date(y, m - 1, d);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d ||
    dt > today
  )
    return "Choose a valid date in the past.";
  const age =
    today.getFullYear() -
    y -
    (today.getMonth() + 1 < m ||
    (today.getMonth() + 1 === m && today.getDate() < d)
      ? 1
      : 0);
  return age >= 18 ? "" : "You must be at least 18 to register.";
}
export function passwordChecks(p, name = "", mail = "") {
  const lower = p.toLowerCase(),
    compact = (s) => s.toLowerCase().replace(/\s/g, "");
  return [
    ["At least 12 characters", [...p].length >= 12],
    ["Uppercase and lowercase letters", /\p{Lu}/u.test(p) && /\p{Ll}/u.test(p)],
    [
      "A number and a special character",
      /\d/.test(p) && /[^\p{L}\p{N}\s]/u.test(p),
    ],
    ["No whitespace", !!p && !/\s/.test(p)],
    [
      "No common or repeated patterns",
      !!p &&
        !/(password|qwerty|letmein|welcome123|123456|abc123|admin123|(.)\2{3}|(.{2,6})\3{2})/i.test(
          p,
        ),
    ],
    [
      "Excludes your full name and email",
      !!p &&
        (!name.trim() || !compact(p).includes(compact(name.trim()))) &&
        (!mail.trim() || !lower.includes(mail.trim().toLowerCase())),
    ],
  ];
}
export const required = (v) =>
  String(v ?? "").trim() ? "" : "This field is required.";
export function range(v, min, max, integer = false) {
  const n = Number(v);
  return v !== "" &&
    Number.isFinite(n) &&
    n >= min &&
    n <= max &&
    (!integer || Number.isInteger(n))
    ? ""
    : "Enter " +
        (integer ? "a whole number" : "a number") +
        " from " +
        min +
        " to " +
        max +
        ".";
}
export function url(v, host) {
  if (!v.trim()) return "";
  try {
    const u = new URL(v);
    if (
      !["http:", "https:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      !u.hostname.includes(".") ||
      (host &&
        (![host, "www." + host].includes(u.hostname) || u.pathname.length < 2))
    )
      throw Error();
    return "";
  } catch {
    return (
      "Enter a valid " + (host ? host + " profile" : "HTTP or HTTPS") + " URL."
    );
  }
}
export function resume(f) {
  if (!f) return "Select a PDF or DOCX resume.";
  const ext = f.name.split(".").pop().toLowerCase(),
    mime = {
      pdf: "application/pdf",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  if (!Object.hasOwn(mime, ext) || (f.type && f.type !== mime[ext]))
    return "Choose a matching PDF or DOCX file.";
  return f.size > 0 && f.size <= 5 * 1024 * 1024
    ? ""
    : "Choose a non-empty file of 5 MB or less.";
}
