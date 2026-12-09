// Round 4b journey (PRD §20): a 15-year-old signs up as a student, is asked to link a parent
// before booking, sends the link; Rana confirms on أبنائي and sees the student. Round 4c: Noor books
// Lama at home; the request waits for Rana's yes before it reaches Lama.
// Run: BASE_URL=http://localhost:8097 node e2e/student.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const visible = (p, name) => p.getByRole("button", { name, exact: true }).locator("visible=true").first();
const shown = (p, text) => p.getByText(text).locator("visible=true").count();
const field = (p, label) => p.getByLabel(label, { exact: true }).locator("visible=true").first();

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0944 333 001");
  await visible(p, "أنا طالب").click();
  await field(p, "اسمك").fill("نور");
  await visible(p, "المزة").click();
  await visible(p, "التاسع").click();
  await field(p, "اليوم").fill("1");
  await field(p, "الشهر").fill("5");
  await field(p, "السنة").fill("2016");
  await visible(p, "لنبدأ").click();
  await p.waitForTimeout(500);
  ok((await shown(p, /التطبيق للطلاب من عمر ١٣ سنة فأكثر/)) === 1, "under 13 is sent to a parent");
  await field(p, "السنة").fill("2011");
  await visible(p, "لنبدأ").click();
  await p.waitForTimeout(800);
  ok(p.url().endsWith("/schedule") && (await shown(p, "يجب ربط حساب أهلك قبل أول حجز.")) >= 1, "a 15-year-old lands on جدولي and is asked to link a parent first");
  ok((await p.getByRole("tab", { name: /أبنائي/ }).count()) === 0, "a student has no أبنائي tab");

  await visible(p, "ولي أمري").click();
  await p.waitForTimeout(400);
  await field(p, "رقم ولي أمرك").fill("0944 333 001");
  await visible(p, "أرسل الرابط").click();
  await p.waitForTimeout(300);
  ok((await shown(p, /هذا رقمك أنت/)) === 1, "the student's own number is refused");
  await field(p, "رقم ولي أمرك").fill("0933 222 001");
  await visible(p, "أرسل الرابط").click();
  await p.waitForTimeout(400);
  ok((await shown(p, /أرسلنا الرابط إلى/)) === 1, "the link is sent to the parent's number");

  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "تسجيل الخروج").click();
  await p.waitForTimeout(500);
  await signIn(p, "0933 222 001");
  ok((await shown(p, /يريد نور ربط حسابه بك/)) === 1, "Rana sees Noor asking to link on أبنائي");
  await visible(p, "تأكيد · نور").click();
  await p.waitForTimeout(600);
  ok((await shown(p, /يريد نور ربط حسابه بك/)) === 0 && (await shown(p, "نور · التاسع")) >= 1, "after confirming, Noor is one of Rana's children");

  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "تسجيل الخروج").click();
  await p.waitForTimeout(500);
  await signIn(p, "0944 333 001");
  ok((await shown(p, "يجب ربط حساب أهلك قبل أول حجز.")) === 0, "once linked, the student is no longer told to link");
  // A student opening a parent's page is covered by paths.test.ts (a reload resets the mockup).

  await p.getByRole("tab", { name: /البحث/ }).click();
  await p.waitForTimeout(500);
  await visible(p, "لمى الصباغ").click();
  await p.getByRole("button", { name: "احجز حصة تجريبية" }).locator("visible=true").last().click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: / م$/ }).locator("visible=true").first().click();
  await visible(p, "أرسل الطلب").click();
  await p.waitForTimeout(600);
  ok((await shown(p, "بانتظار موافقة الأهل")) >= 1 && (await shown(p, /لذا يصله الطلب بعد موافقة أهلك/)) === 1, "Noor's home-visit request waits for her parent");

  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "تسجيل الخروج").click();
  await p.waitForTimeout(500);
  await signIn(p, "0933 222 001");
  await p.getByRole("tab", { name: /طلباتي/ }).click();
  await p.waitForTimeout(500);
  ok((await shown(p, /يريد نور أن يأتي الأستاذ إلى البيت/)) === 1, "Rana is asked about the home visit on طلباتي");
  await visible(p, "موافق").click();
  await p.waitForTimeout(600);
  ok((await shown(p, /يريد نور أن يأتي الأستاذ إلى البيت/)) === 0 && (await shown(p, "بانتظار رد الأستاذ")) >= 1, "after Rana's yes it goes to Lama");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
