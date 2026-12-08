import test from "node:test";
import assert from "node:assert/strict";
import {
  fullName,
  email,
  phone,
  normalizePhone,
  birth,
  passwordChecks,
  range,
  url,
  resume,
} from "../js/validation.js";
import { jobs, filterJobs } from "../js/data/jobs.js";
import { read, write } from "../js/storage.js";
test("Unicode names and invalid names", () => {
  for (const s of ["Zoë Li", "अनन्या राव", "Mary-Jane O’Neil"])
    assert.equal(fullName(s), "");
  for (const s of ["7", "1234", "A", "<img>"]) assert.ok(fullName(s));
});
test("email and mobile", () => {
  assert.equal(email("a@hire.example"), "");
  assert.ok(email("a@.example"));
  assert.equal(phone("+91 9876543210"), "");
  assert.equal(normalizePhone("9876543210"), "+919876543210");
  assert.ok(phone("1234567890"));
});
test("birthday boundaries and calendar validity", () => {
  const now = new Date(2026, 11, 5);
  assert.equal(birth("2008-12-05", now), "");
  for (const s of ["2008-12-06", "1999-02-29", "2028-01-01", "bad"])
    assert.ok(birth(s, now));
});
test("password requirements", () => {
  const ok = (p, n, e) => passwordChecks(p, n, e).every(([, v]) => v);
  assert.ok(ok("Forest!Orbit72"));
  for (const p of [
    "Password!987",
    "Ab!ab!ab!ab!",
    "Forest Orbit72!",
    "Forest!aaaa72",
    "forest!orbit72",
    "FOREST!ORBIT72",
    "Forest!Orbit",
    "ForestOrbit72",
  ])
    assert.ok(!ok(p));
  assert.ok(!ok("SaraLi!Forest72", "Sara Li"));
  assert.ok(!ok("me@hire.example!72A", "", "me@hire.example"));
});
test("numeric limits and professional links", () => {
  assert.equal(range("0", 0, 10), "");
  assert.ok(range("10.1", 0, 10));
  assert.ok(range("2020.5", 1950, 2030, true));
  assert.ok(url("javascript:alert(1)"));
  assert.ok(url("https://github.com.example/a", "github.com"));
  assert.equal(url("https://github.com/demo", "github.com"), "");
});
test("file type and size boundaries", () => {
  for (const [n, t] of [
    ["sample.pdf", "application/pdf"],
    [
      "sample.docx",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  ]) {
    assert.equal(resume({ name: n, type: t, size: 5242880 }), "");
    assert.equal(resume({ name: n, type: "", size: 1 }), "");
    assert.ok(resume({ name: n, type: t, size: 5242881 }));
  }
  assert.ok(resume({ name: "bad.pdf", type: "text/plain", size: 3 }));
  assert.ok(resume({ name: "bad.txt", size: 3 }));
  assert.ok(resume(null));
});
test("combined discovery filters and ordering", () => {
  assert.equal(new Set(jobs.map((j) => j.id)).size, 32);
  assert.ok(filterJobs(jobs, { q: "typescript" }).length);
  assert.equal(filterJobs(jobs, { q: "impossible role" }).length, 0);
  const result = filterJobs(jobs, {
    mode: "Remote",
    salary: "10",
    sort: "salary",
  });
  assert.ok(
    result.length && result.every((j) => j.mode === "Remote" && j.min >= 10),
  );
  assert.deepEqual(
    result.map((j) => j.max),
    result.map((j) => j.max).sort((a, b) => b - a),
  );
  assert.equal(filterJobs(jobs, { sort: "date" })[0].days, 0);
});
test("storage recovers from malformed or unavailable storage", () => {
  globalThis.fixture = {
    getItem() {
      return "{";
    },
    setItem() {
      throw Error();
    },
  };
  assert.equal(read("test", 42, "fixture"), 42);
  assert.equal(write("test", 1, "fixture"), false);
});
