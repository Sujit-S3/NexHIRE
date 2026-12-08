export function read(key, fallback, area = "localStorage") {
  try {
    return JSON.parse(globalThis[area].getItem("hire.v1." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key, value, area = "localStorage") {
  try {
    globalThis[area].setItem("hire.v1." + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function drop(key, area = "localStorage") {
  try {
    globalThis[area].removeItem("hire.v1." + key);
  } catch {}
}
