// T9 journey: Samer raises his maths price, moves his running plans too, then pauses the subject.
// Run: BASE_URL=http://localhost:8099 node e2e/offerings.cjs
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
  await visible(p, "موادي وأسعاري").click();
  await p.waitForTimeout(500);
  ok((await p.getByText("الحصة ٦٠٠ ل.س · ساعة ونصف").count()) === 1, "Samer sees his maths at 600 for an hour and a half");

  await visible(p, "عدّل · رياضيات").click();
  await p.waitForTimeout(400);
  await p.getByLabel("سعر الحصة (ل.س)").fill("700");
  await visible(p, "احفظ").click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/عدد الخطط على هذه المادة بالسعر القديم/).count()) === 1, "a new price asks whether running plans follow");
  await visible(p, "نعم، غيّر سعرها").click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/تغيّر السعر بدءاً من الغد/).count()) === 1, "running plans move from tomorrow and families are told");
  await visible(p, "تم").click();
  await p.waitForTimeout(400);
  ok((await p.getByText("الحصة ٧٠٠ ل.س · ساعة ونصف").count()) === 1, "the list shows the new price");

  await visible(p, "خيارات أخرى").click();
  ok((await p.getByText(/يبقى كما هو: الخطط/).count()) === 1, "pausing first says what stays as it is");
  await visible(p, "نعم، أوقفها").click();
  await p.waitForTimeout(400);
  ok((await p.getByText("متوقفة").count()) === 1, "the subject shows as paused");

  // Rana searching maths for Salma no longer finds Samer.
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "رنا (ولي أمر كريم وسلمى)").click();
  await p.waitForTimeout(500);
  await p.getByRole("tab", { name: /البحث/ }).click();
  await visible(p, "سلمى · بكالوريا علمي").click();
  await p.waitForTimeout(600);
  ok((await p.getByRole("button", { name: "سامر الحلبي" }).count()) === 0, "a paused subject is out of search");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
