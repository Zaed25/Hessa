// AI journeys (docs/ai-plan.md): Samer records with one sentence and a confirm, writes a note in
// one sentence, and a family searches in words. Run: BASE_URL=http://localhost:8099 node e2e/assistant.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const SHOTS = process.env.SHOTS;
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const visible = (p, name) => p.getByRole("button", { name, exact: true }).locator("visible=true").first();
const shown = (p, text) => p.getByText(text).locator("visible=true").count();
const shot = async (p, name) => SHOTS && p.screenshot({ path: `${SHOTS}/${name}.png` });

async function say(p, label, text) {
  await p.getByLabel(label).locator("visible=true").fill(text);
  await p.getByLabel(label).locator("visible=true").press("Enter");
  await p.waitForTimeout(400);
}

async function teacherDay(p) {
  await signIn(p, "0944 111 001");
  ok((await shown(p, "جرّب")) === 1, "يومي shows the assistant with example sentences");
  await say(p, "جملة للمساعد", "مرحبا كيفك");
  ok((await shown(p, /لم أفهم الجملة/)) === 1, "small talk is not understood, with a hint");

  await say(p, "جملة للمساعد", "قبضت ستمئة من ليان وغياب كريم");
  ok((await shown(p, "هل هذا صحيح؟")) === 1, "a sentence becomes a confirmation card");
  ok((await shown(p, /دفعة ٦٠٠ ل.س نقداً من ليان/)) === 1, "the payment is read from spoken words, and says cash");
  ok((await shown(p, /لا يوجد طالب باسم «كريم»/)) === 1, "a name that is not Samer's student is asked about, not guessed");
  ok((await shown(p, "لن يُسجَّل: غياب كريم")) === 1, "the card says what ثبّت will not write");
  await shot(p, "ai-1-confirm");
  await visible(p, "ثبّت").click();
  await p.waitForTimeout(500);
  ok((await shown(p, "تم. سُجّل كل شيء.")) === 1, "after ثبّت the payment is written");

  await say(p, "جملة للمساعد", "انتهت حصة ليان، أخذنا المعادلات والواجب تمارين الصفحة ٤٠");
  ok((await shown(p, /حصة ليان تمّت/)) === 1 && (await shown(p, /ملاحظة لـليان: المعادلات/)) === 1, "attendance and the note come from one sentence");
  ok((await shown(p, /حصة ليان تمّت \(.*الأربعاء/)) === 1, "an older un-recorded lesson shows its day before ثبّت");
  ok((await shown(p, /يراها الطالب وولي الأمر المرتبط/)) === 1, "the card says who will read the note");
  await shot(p, "ai-2-done-note");
  await visible(p, "ثبّت").click();
  await p.waitForTimeout(500);
  ok((await shown(p, "تم. سُجّل كل شيء.")) === 1, "the lesson is recorded and its note saved, in that order");
  await say(p, "جملة للمساعد", "غياب ليان");
  ok((await shown(p, /حصة ليان لم تبدأ بعد/)) === 1, "today's later lesson cannot be recorded before it starts");
}

async function quickNote(p) {
  await p.getByRole("tab", { name: /طلابي/ }).click();
  await p.waitForTimeout(300);
  await p.getByRole("tab", { name: /يومي/ }).click();
  await p.waitForTimeout(300);
  const write = p.getByRole("button", { name: /اكتب ملاحظة|ملاحظة/ }).locator("visible=true").first();
  if ((await write.count()) === 0) return console.log("SKIP: no lesson to note today");
  await write.click();
  await p.waitForTimeout(500);
  await say(p, "قل الملاحظة بجملة", "راجعنا التكامل والواجب ورقة العمل");
  ok((await p.getByLabel("الواجب").locator("visible=true").inputValue()) === "ورقة العمل", "one sentence fills the note's homework");
  await shot(p, "ai-3-quick-note");
}

async function familySearch(p) {
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "تسجيل الخروج").click();
  await p.waitForTimeout(500);
  await signIn(p, "0933 222 001");
  await p.getByRole("tab", { name: /ابحث|البحث/ }).click();
  await p.waitForTimeout(500);
  await say(p, "ابحث بجملة", "أستاذة فيزياء لسلمى أونلاين");
  ok((await shown(p, /فهمت: فيزيا، سلمى، أستاذة، أونلاين/)) === 1, "the family sees what was understood, in the chips' words");
  await shot(p, "ai-4-search");
  await say(p, "ابحث بجملة", "أستاذ كيمياء");
  ok((await shown(p, /لا تتوفر مادة «كيمياء»/)) === 1, "an unknown subject is said plainly, not searched as something else");
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await teacherDay(p);
  await quickNote(p);
  await familySearch(p);
  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
