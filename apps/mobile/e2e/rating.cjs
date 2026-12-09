// 5c journey: Karim has had two lessons with Lama, so أبنائي asks Rana to rate her. She gives
// four stars and a comment; the prompt leaves, and Lama's profile shows the comment, unsigned.
// Run: BASE_URL=http://localhost:8099 node e2e/rating.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const live = (p, name) => p.getByRole("button", { name, exact: true }).and(p.locator(":not([inert] *)")).first();
const shown = (p, text) => p.getByText(text).and(p.locator(":not([inert] *)")).count();

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0933 222 001");
  ok((await shown(p, "تمّت حصتان مع لمى الصباغ. ما رأيك؟")) === 1, "أبنائي asks about Lama after two lessons");
  await live(p, "قيّم لمى الصباغ").click();
  await p.waitForTimeout(500);
  ok(await live(p, "أرسل التقييم").isDisabled(), "send waits for the stars");
  await p.getByRole("radio", { name: "٤ من ٥" }).and(p.locator(":not([inert] *)")).first().click();
  await p.getByLabel("تعليق (اختياري)").and(p.locator(":not([inert] *)")).first().fill("صبورة وشرحها واضح");
  await live(p, "أرسل التقييم").click();
  await p.waitForTimeout(700);
  ok((await shown(p, "تمّت حصتان مع لمى الصباغ. ما رأيك؟")) === 0, "the prompt leaves once rated");

  await p.locator('[role="tab"]:not([inert] *)', { hasText: "البحث" }).first().click();
  await live(p, "كريم · التاسع").click();
  await p.waitForTimeout(400);
  await live(p, "لمى الصباغ").click();
  await p.waitForTimeout(700);
  ok((await shown(p, "صبورة وشرحها واضح")) === 1, "Lama's profile shows the comment");
  ok((await shown(p, /رنا/)) === 0, "without Rana's name");
  ok((await live(p, "عدّل تقييمك").count()) === 1, "and Rana can edit hers from there");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
