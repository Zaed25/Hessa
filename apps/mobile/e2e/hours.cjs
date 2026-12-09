// T4 journey: Samer takes Saturday off, sees Lian's lesson will be cancelled, confirms;
// Lian's family sees why, with no fee. Run: BASE_URL=http://localhost:8099 node e2e/hours.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const visible = (p, name) => p.getByRole("button", { name, exact: true }).locator("visible=true").first();

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0944 111 001");
  await p.getByRole("tab", { name: /حسابي/ }).click();
  await visible(p, "أوقاتي").click();
  await p.waitForTimeout(500);
  ok((await p.getByText("الجدول الأسبوعي").count()) === 1, "أوقاتي opens on the weekly hours");

  await visible(p, "أضف إجازة").click();
  await visible(p, "السبت ١٢ كانون الأول").click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/ستُلغى هذه الحصص بلا أي رسوم/).count()) === 1, "a day off lists the lessons it cancels before saving");
  await visible(p, "اعتمد الإجازة").click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/حُفظت الإجازة. عدد الحصص الملغاة: [١-٩]/).count()) === 1, "the day off is saved and its lessons cancelled");
  await visible(p, "تم").click();
  ok((await p.getByText(/١٢ كانون الأول · كل اليوم/).count()) === 1, "the day off is listed");

  // Lian's family is told.
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "تسجيل الخروج").click();
  await p.waitForTimeout(500);
  await signIn(p, "0933 222 003");
  await p.getByRole("tab", { name: /جدولي/ }).click();
  await p.waitForTimeout(600);
  ok((await p.getByText(/أُلغيت حصة ليان مع سامر الحلبي .*الأستاذ في إجازة هذا اليوم. بلا أي رسوم./).count()) >= 1, "the family sees the lesson was called off, with no fee");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
