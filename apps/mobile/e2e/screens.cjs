// Captures mockup screens at phone and desktop width. Usage: OUT=dir node e2e/screens.cjs
// Teacher screens are reached through the demo panel, because a reload resets the mockup data.
// A reload also signs out, so each page signs Rana in and the app returns to that page.
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const OUT = process.env.OUT ?? "screens";

const guardianPages = [
  ["G4-search", "/search"],
  ["G5-teacher", "/teacher/t-samer?childId=s-salma"],
  ["G6-book", "/book/t-samer?childId=s-salma"],
  ["G7-requests", "/requests"],
  ["G8-schedule", "/schedule"],
  ["G10-plans", "/plans"],
];

const openDemo = (p) => p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();

async function shoot(page, name, label) {
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${name}-${label}.png`, fullPage: true });
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  for (const [label, width, height] of [["mobile", 390, 844], ["desktop", 1280, 900]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(B + "/");
    await page.getByText("أهلاً بك في حصّة").waitFor();
    await shoot(page, "G1-welcome", label);
    for (const [name, url] of guardianPages) {
      await page.goto(B + url);
      await page.getByText("أهلاً بك في حصّة").waitFor();
      await signIn(page, "0933 222 001");
      await shoot(page, name, label);
    }
    await openDemo(page);
    await shoot(page, "D-demo", label);
    await page.getByRole("button", { name: "أ. سامر (أستاذ رياضيات)" }).click();
    await shoot(page, "T2-day", label);
    await page.getByRole("tab", { name: /الطلبات/ }).click();
    await shoot(page, "T3-inbox", label);
    await page.getByRole("tab", { name: /الخطط/ }).click();
    await shoot(page, "T7-plans", label);
    await page.getByRole("button", { name: "أرسل عرض خطة" }).first().click();
    await page.getByRole("button", { name: "السبت", exact: true }).click();
    await shoot(page, "T7-offer-conflict", label);
    await page.close();
  }
  await browser.close();
})();
