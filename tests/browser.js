import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url),
  base = process.env.HIRE_URL || "http://127.0.0.1:4173";
const executablePath =
  process.env.CHROME_PATH ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find(fs.existsSync);
const browser = await chromium.launch({ executablePath, headless: true }),
  context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  }),
  page = await context.newPage(),
  errors = [],
  violations = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.setDefaultTimeout(15000);
page.setDefaultNavigationTimeout(45000);
const at = (p) => page.goto(base + p, { waitUntil: "domcontentloaded" }),
  click = (t) => page.getByRole("button", { name: t, exact: true }).click(),
  fill = (k, val) => page.locator('[name="' + k + '"]').fill(val),
  link = (t) =>
    page.getByRole("link", { name: t, exact: true }).first().click();
const output = "tests/output";
fs.mkdirSync(output, { recursive: true });
async function audit(tag) {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const vs = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      })
    ).violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  );
  if (vs.length) violations.push([tag, vs]);
}
async function widthCheck(path) {
  for (const w of [320, 375, 576, 768, 992, 1200, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path +
        " overflow at " +
        w +
        " " +
        (await page.evaluate(() =>
          [...document.querySelectorAll("main *")]
            .filter((n) => n.getBoundingClientRect().right > innerWidth + 1)
            .map((n) => n.tagName + "." + n.className)
            .slice(0, 8)
            .join(", "),
        )),
    );
  }
}
try {
  await at("/");
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await widthCheck("home");
  await page.screenshot({ path: output + "/landing-desktop.png" });
  await audit("home");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: output + "/landing-mobile.png" });
  await click("Navigation menu");
  await link("Find jobs");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goBack();
  await page.goForward();
  await page.getByRole("heading", { name: "Find your next role" }).waitFor();
  console.log("PASS home, responsive navigation and history");
  await page
    .getByRole("searchbox", { name: "Search jobs" })
    .fill("nexhire-no-role");
  await page.getByText("No matching opportunities").waitFor();
  await click("Clear filters");
  await click("Next");
  await page.getByText("Page 2 of 6").waitFor();
  await page.getByLabel("Sort by").selectOption("salary");
  await widthCheck("jobs");
  await audit("jobs");
  await at("/apply/role-1");
  await page.getByRole("heading", { name: "Welcome back" }).waitFor();
  await click("Explore with demo account");
  await page.getByRole("heading", { name: "Personal information" }).waitFor();
  await click("Continue");
  assert.equal(await page.locator(":focus").getAttribute("name"), "name");
  for (const [k, val] of Object.entries({
    name: "Demo Candidate",
    email: "fiction@hire.example",
    mobile: "9876543210",
    location: "Pune",
  }))
    await fill(k, val);
  await click("Continue");
  await page.locator("[name=qualification]").selectOption("Diploma");
  await fill("university", "Demo University");
  await fill("year", "2021");
  await fill("grade", "11");
  await click("Continue");
  assert.equal(await page.locator(":focus").getAttribute("name"), "grade");
  await fill("grade", "8.8");
  await click("Previous");
  assert.equal(
    await page.locator("[name=mobile]").inputValue(),
    "+919876543210",
  );
  await click("Continue");
  await click("Continue");
  await fill("experience", "2");
  await fill("employer", "Demo Studio");
  await fill("skill", "JavaScript");
  await click("Add skill");
  await fill("salary", "13");
  await fill("github", "https://github.com/demo");
  await page.locator("[name=resume]").setInputFiles({
    name: "test.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("demo"),
  });
  await page.getByText("Choose a matching PDF or DOCX file.").waitFor();
  await page.locator("[name=resume]").setInputFiles({
    name: "fiction.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("demo"),
  });
  await click("Continue");
  await page.getByRole("heading", { name: "Review application" }).waitFor();
  await widthCheck("review");
  await audit("review");
  await page.getByRole("checkbox").check();
  await click("Submit application");
  await click("Confirm submission");
  await page
    .getByRole("heading", { name: "Applications", exact: true })
    .waitFor();
  await click("View details");
  await page
    .getByLabel("Simulated recruiter decision")
    .selectOption("Interview Scheduled");
  await click("Save simulated status");
  await page
    .locator("article")
    .getByText("Interview Scheduled", { exact: true })
    .waitFor();
  await at("/apply/role-1");
  await page.getByRole("heading", { name: "Already applied" }).waitFor();
  await at("/jobs/role-1");
  await click("Save job · Product Designer");
  await at("/saved");
  await page.getByRole("link", { name: "Product Designer" }).waitFor();
  await page.reload();
  await page.getByRole("link", { name: "Product Designer" }).waitFor();
  await at("/dashboard");
  await page.locator("canvas").first().waitFor();
  assert.equal(await page.locator("canvas").count(), 3);
  await widthCheck("dashboard");
  await audit("dashboard");
  await at("/applications");
  await click("Withdraw");
  await click("Confirm withdrawal");
  await page
    .locator("article")
    .getByText("Withdrawn", { exact: true })
    .waitFor();
  console.log(
    "PASS application, validation, save, persistence, tracking, dashboard",
  );
  await at("/profile");
  await click("Edit profile");
  await fill("name", "Test Candidate");
  await fill("bio", "<b>literal text</b>");
  await page.getByLabel("New skill").fill("Figma");
  await click("Add skill");
  await page.getByLabel("New skill").fill("figma");
  await click("Add skill");
  await page.getByText("Enter a new, non-duplicate skill.").waitFor();
  await click("Save profile");
  assert.equal(
    await page.getByText("<b>literal text</b>", { exact: true }).count(),
    1,
  );
  await at("/settings");
  await click("Dark");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await audit("dark settings");
  await click("Simulate expiration");
  await page.getByRole("heading", { name: "Welcome back" }).waitFor();
  await at("/register");
  await fill("name", "Riya Shah");
  await fill("email", "candidate@hire.example");
  await page.getByText("This demo email is already registered.").waitFor();
  await fill("email", "riya@hire.example");
  await fill("mobile", "9876543210");
  await fill("birth", "2000-06-12");
  await fill("password", "weak");
  await fill("confirm", "bad");
  await page.getByText("Passwords must match.").waitFor();
  assert.ok(
    await page.getByRole("button", { name: "Create account" }).isDisabled(),
  );
  await fill("password", "Forest!Orbit72");
  await fill("confirm", "Forest!Orbit72");
  await page.getByRole("checkbox").check();
  await audit("registration dark");
  await click("Create account");
  await page.locator("canvas").first().waitFor();
  await link("Settings");
  await click("Sign out");
  await link("Sign in");
  await fill("email", "riya@hire.example");
  await fill("password", "Forest!Orbit72");
  await click("Sign in");
  await page.locator("canvas").first().waitFor();
  const raw = await page.evaluate(() =>
    JSON.stringify([
      Object.entries(localStorage),
      Object.entries(sessionStorage),
    ]),
  );
  for (const s of [
    "Forest!Orbit72",
    "riya@",
    "fiction@",
    "9876543210",
    "fiction.pdf",
    "Demo University",
    "literal text",
  ])
    assert.ok(!raw.includes(s), "sensitive data persisted");
  await at("/jobs/missing");
  await page.getByRole("heading", { name: "Page unavailable" }).waitFor();
  await at("/not-a-route");
  await page.getByRole("heading", { name: "Page unavailable" }).waitFor();
  await page.evaluate(() => {
    localStorage.setItem("hire.v1.preferences", "{");
    localStorage.setItem(
      "hire.v1.account.demo",
      '{"saved":"broken","applications":[{}]}',
    );
  });
  await at("/login");
  await click("Explore with demo account");
  await page.locator("canvas").first().waitFor();
  console.log(
    "PASS profile, registration, login, expiration, privacy, malformed storage, invalid routes",
  );
  fs.writeFileSync(
    output + "/audit.json",
    JSON.stringify({ errors, violations }, null, 2),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(violations, []);
  console.log("PASS console and accessibility scans");
} finally {
  await browser.close();
}
