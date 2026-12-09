// G1 journeys: a new teacher and a new parent sign up; the parent finds the teacher's link waiting.
// Run: BASE_URL=http://localhost:8099 node e2e/login.cjs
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
  await p.goto(B + "/day");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  ok((await p.getByText("أهلاً بك في حصّة").count()) === 1, "a tab opened while signed out goes to the welcome screen");

  await p.getByLabel("رقم موبايلك").fill("123");
  await p.getByRole("button", { name: "أرسل لي الرمز" }).click();
  ok((await p.getByText(/اكتب رقم موبايل سورياً صحيحاً/).count()) === 1, "a wrong number is refused in plain words");

  // New teacher: Hiba, a آنسة. She lands on her day, then adds a student for a new number.
  const started = Date.now();
  await signIn(p, "0955 000 111");
  ok((await p.getByText("أول مرة هنا؟ أهلاً وسهلاً").count()) === 1, "a new number is asked who they are");
  await visible(p, "أنا أستاذ").click();
  await p.getByLabel("اسمك").fill("هبة");
  await visible(p, "لنبدأ").click();
  ok((await p.getByText("اختر أستاذ أو آنسة.").count()) === 1, "a teacher must pick أستاذ or آنسة");
  await visible(p, "آنسة").click();
  await visible(p, "لنبدأ").click();
  ok((await p.getByText(/التطبيق للبالغين فقط/).count()) >= 1, "sign-up is refused without saying 18 or older (minor protection)");
  await visible(p, "عمري ١٨ سنة أو أكثر").click();
  await visible(p, "لنبدأ").click();
  await p.waitForTimeout(700);
  ok((await p.getByText("ماذا تدرّس؟").count()) === 1, `the new teacher lands on setup in ${((Date.now() - started) / 1000).toFixed(1)}s`);

  // T1: subject and price, then areas, then hours. Each step checks its input.
  await visible(p, "التالي").click();
  ok((await p.getByText("اختر المادة.").count()) === 1, "setup asks for a subject first");
  await visible(p, "فيزيا").click();
  await visible(p, "التاسع").click();
  await visible(p, "عند الطالب").click();
  await p.getByLabel("سعر الحصة (ل.س)").fill("500");
  ok((await p.getByText(/الحصة التجريبية: ٢٥٠ ل.س/).count()) === 1, "the trial price defaults to half");
  await visible(p, "التالي").click();
  await p.waitForTimeout(400);
  ok((await p.getByText("إلى أين تذهب؟ (للدرس عند الطالب)").count()) === 1, "lessons at the student's ask which areas she travels to");
  await visible(p, "المزة").click();
  await visible(p, "التالي").click();
  await p.waitForTimeout(400);
  await visible(p, "السبت").click();
  await visible(p, "الاثنين").click();
  await visible(p, "التالي").click();
  await p.waitForTimeout(500);
  ok((await p.getByText("انتهينا! يمكنك الآن استقبال الطلاب").count()) === 1, `setup done in ${((Date.now() - started) / 1000).toFixed(1)}s (target under 3 minutes for a real teacher)`);
  await visible(p, "انتقل إلى يومي").click();
  await p.waitForTimeout(500);
  ok((await p.getByText("حسابك لا يظهر في البحث بعد. أكمل الإعداد.").count()) === 0, "her day shows no setup warning once done");

  // Samer adds Noor for a number nobody has yet; that parent signs up and finds the link waiting.
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "أ. سامر (أستاذ رياضيات)").click();
  await p.waitForTimeout(600);
  await p.getByRole("tab", { name: /طلابي/ }).click();
  await visible(p, "أضف طالباً").click();
  await p.getByLabel("اسم الطالب").fill("نور");
  await p.getByLabel("موبايل ولي الأمر").fill("0955 000 222");
  await visible(p, "أضفه").click();
  await p.waitForTimeout(400);
  await visible(p, "تم").click();
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "تسجيل الخروج").click();
  await p.waitForTimeout(600);
  await signIn(p, "+963 955 000 222");
  await visible(p, "أنا ولي أمر").click();
  await p.getByLabel("اسمك").fill("أم نور");
  await visible(p, "المزة").click();
  await visible(p, "عمري ١٨ سنة أو أكثر").click();
  await visible(p, "لنبدأ").click();
  await p.waitForTimeout(700);
  ok((await p.getByText(/أضاف سامر الحلبي نور/).count()) === 1, "the new parent sees Samer's link waiting on أبنائي");
  await visible(p, "تأكيد").click();
  await p.waitForTimeout(500);
  await visible(p, "نعم، أؤكّد").click();
  await p.waitForTimeout(700);
  ok((await p.getByText(/أضاف سامر الحلبي نور/).count()) === 0 && (await p.getByText("نور").count()) >= 1, "after confirming, Noor is on her home");

  // A parent opening a teacher-only page is sent to their own home, and nothing shows first.
  await p.goto(B + "/student/s-lian");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0933 222 001");
  ok(p.url().endsWith("/children") && (await p.getByText("ليان").locator("visible=true").count()) === 0, "a parent can't open a teacher's student page");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
