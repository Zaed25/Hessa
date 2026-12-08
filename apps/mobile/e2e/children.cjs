// G2 journey: a new parent signs up, adds a child for search, edits the grade, archives
// and brings the child back; a child with a running plan can't be archived.
// Run: BASE_URL=http://localhost:8099 node e2e/children.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const visible = (p, name) => p.getByRole("button", { name, exact: true }).locator("visible=true").first();
const shown = (p, text) => p.getByText(text).locator("visible=true").count();

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلا بحصّة").waitFor();
  const started = Date.now();
  await signIn(p, "0955 123 456");
  await visible(p, "أنا ولي أمر، أو طالب عمري ١٨ أو أكتر").click();
  await p.getByLabel("اسمك").fill("أبو نور");
  await visible(p, "المزة").click();
  await visible(p, "عمري ١٨ سنة أو أكتر").click();
  await visible(p, "يلا نبلّش").click();
  await p.waitForTimeout(700);
  ok((await shown(p, "ما في ولاد لسا")) === 1, `the new parent is on ولادي in ${((Date.now() - started) / 1000).toFixed(1)}s (target under a minute)`);

  await visible(p, "ضيف ولد").click();
  await p.waitForTimeout(400);
  await visible(p, "احفظ").click();
  ok((await shown(p, "اكتب الاسم.")) === 1, "a child needs a name");
  await p.getByLabel("اسم الولد").locator("visible=true").fill("نور");
  await visible(p, "التاسع").click();
  await visible(p, "احفظ").click();
  await p.waitForTimeout(500);
  ok((await shown(p, /انضاف نور/)) === 1, "the child is added, with the parent's area already picked");
  await visible(p, "دوّر على أستاذ").click();
  await p.waitForTimeout(800);
  ok((await shown(p, "نور · التاسع")) === 1, "search opens with the new child");

  await p.getByRole("tab", { name: /ولادي/ }).click();
  await p.waitForTimeout(500);
  await visible(p, "عدّل · نور").click();
  await p.waitForTimeout(400);
  await visible(p, "بكالوريا علمي").click();
  await visible(p, "احفظ").click();
  await p.waitForTimeout(500);
  ok((await shown(p, "نور · بكالوريا علمي")) >= 1 && (await shown(p, "نور · التاسع")) === 0, "the grade is changed");

  await visible(p, "عدّل · نور").click();
  await p.waitForTimeout(400);
  await visible(p, "أرشفة").click();
  await visible(p, "أرشف").click();
  await p.waitForTimeout(500);
  ok((await visible(p, "عدّل · نور").count()) === 0, "an archived child leaves ولادي");
  await visible(p, "الولاد المؤرشفين").click();
  await visible(p, "رجّعو · نور").click();
  await p.waitForTimeout(500);
  ok((await visible(p, "عدّل · نور").count()) === 1, "and comes back");

  // Rana's Karim has a running plan.
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await visible(p, "اطلع من الحساب").click();
  await p.waitForTimeout(500);
  await signIn(p, "0933 222 001");
  await visible(p, "عدّل · كريم").click();
  await p.waitForTimeout(400);
  await visible(p, "أرشفة").click();
  await p.waitForTimeout(400);
  ok((await shown(p, /في خطة شغّالة لهالولد/)) === 1, "a child with a running plan can't be archived, and the reason shows");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
