import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const base = process.env.HIRE_URL || "http://127.0.0.1:4173";
const executablePath =
  process.env.CHROME_PATH ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find(fs.existsSync);
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  findings = [],
  widths = [320, 375, 576, 768, 992, 1200, 1440];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
const visit = async (path) => {
  await page.goto(base + path);
  await page.locator("main h1").waitFor();
};
const btn = (name) => page.getByRole("button", { name, exact: true });
try {
  await visit("/");
  await page.locator(".location-picker summary").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.match(
    await page.locator(".location-picker summary").innerText(),
    /Bengaluru/,
  );
  await btn("Search jobs").click();
  await page.waitForURL("**/jobs?**");
  assert.equal(
    await page.getByLabel("Location", { exact: true }).inputValue(),
    "Bengaluru",
  );
  await visit("/login");
  await page.getByLabel("Remember me for 7 days").check();
  await btn("Explore with demo account").click();
  await page.locator("canvas").first().waitFor();
  await visit("/apply/role-1");
  await page.locator("[name=location]").fill("Draft City");
  await page.getByRole("link", { name: "Find jobs", exact: true }).click();
  await page.goBack();
  assert.equal(
    await page.locator("[name=location]").inputValue(),
    "Draft City",
  );
  for (const mode of ["light", "dark"]) {
    await visit("/settings");
    await btn(mode === "dark" ? "Dark" : "Light").click();
    for (const path of [
      "/",
      "/jobs",
      "/jobs/role-1",
      "/apply/role-1",
      "/dashboard",
      "/saved",
      "/applications",
      "/profile",
      "/settings",
      "/login",
      "/register",
      "/404",
    ]) {
      await visit(path);
      await page.evaluate(() => document.fonts.ready);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path + " " + mode + " " + width,
        );
      }
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
      const result = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            },
          })
        ).violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((x) => ({
            target: x.target,
            detail: x.failureSummary,
          })),
        })),
      );
      if (result.length) findings.push({ mode, path, result });
    }
  }
  await visit("/jobs/role-1");
  await btn("Save job · Product Designer").click();
  await visit("/settings");
  await btn("Reset demonstration data").click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);
  await btn("Reset demonstration data").click();
  await btn("Reset data").click();
  await visit("/saved");
  await page.getByText("Your shortlist is ready").waitFor();
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("hire.v1.session"));
    s.until = Date.now() - 1;
    localStorage.setItem("hire.v1.session", JSON.stringify(s));
  });
  await visit("/dashboard");
  assert.ok(page.url().includes("/login?next="));
  fs.mkdirSync("tests/output", { recursive: true });
  fs.writeFileSync(
    "tests/output/routes-audit.json",
    JSON.stringify(
      { routes: 12, themes: 2, widths, errors, findings },
      null,
      2,
    ),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(findings, []);
  console.log(
    "PASS 168 route/theme/width checks, 24 accessibility scans, keyboard picker, reset, modal dismissal, same-tab draft and expired-session guard",
  );
} finally {
  await browser.close();
}
