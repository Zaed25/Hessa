// 5b journey: Rana books a trial for Salma; Samer sees it in الأخبار, opens it and accepts;
// Rana then sees the answer. Done without reloading, since a reload resets the mockup.
// Run: BASE_URL=http://localhost:8099 node e2e/notices.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
// Screens a stack or the other role's tabs keep in the page are inert; only act on live ones.
const live = (p, name, exact = true) => p.getByRole("button", { name, exact }).and(p.locator(":not([inert] *)")).first();
const shown = (p, text) => p.getByText(text).and(p.locator(":not([inert] *)")).count();
const as = async (p, who) => {
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await p.getByRole("button", { name: who }).locator("visible=true").first().click();
  await p.waitForTimeout(700);
};

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0933 222 001");
  ok((await live(p, "الأخبار").count()) === 1, "every main page has الأخبار, with nothing new yet");

  await p.locator('[role="tab"]:not([inert] *)', { hasText: "البحث" }).first().click();
  await live(p, "سلمى · بكالوريا علمي").click();
  await live(p, "سامر الحلبي").click();
  await p.getByRole("button", { name: "احجز حصة تجريبية" }).last().click();
  await p.waitForTimeout(500);
  await live(p, "الثلاثاء ٨ كانون الأول").click();
  await live(p, "٤:٠٠ م").click();
  await live(p, "أرسل الطلب").click();
  await p.waitForTimeout(600);

  await as(p, "أ. سامر (أستاذ رياضيات)");
  ok((await live(p, "الأخبار، ١ جديد").count()) === 1, "Samer's header shows one new notice");
  await live(p, "الأخبار، ١ جديد").click();
  await p.waitForTimeout(500);
  ok((await shown(p, "وصل طلب حصة تجريبية جديد لـسلمى.")) === 1, "الأخبار says a new trial request came for Salma");
  await live(p, "جديد: وصل طلب حصة تجريبية جديد لـسلمى.").click();
  await p.waitForTimeout(600);
  ok((await shown(p, /سلمى · بكالوريا علمي/)) >= 1, "tapping it opens the requests page");
  ok((await live(p, "الأخبار").count()) === 1, "and the count is cleared once the page is left");
  // Requests are listed oldest first, so Salma's new one is the last "قبول".
  await p.getByRole("button", { name: "قبول", exact: true }).and(p.locator(":not([inert] *)")).last().click();
  await p.waitForTimeout(600);

  await as(p, "رنا (ولي أمر كريم وسلمى)");
  ok((await live(p, "الأخبار، ١ جديد").count()) === 1, "Rana's header shows the answer as new");
  await live(p, "الأخبار، ١ جديد").click();
  await p.waitForTimeout(500);
  ok((await shown(p, "قُبلت حصة سلمى التجريبية مع سامر الحلبي.")) === 1, "Rana reads that Salma's trial was accepted");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
