// 5e journey: Samer (pro) previews his profile with one share button and no booking, then
// Lama (free) reads her plan: how many of 3 students, and "تواصل معنا".
// Run: BASE_URL=http://localhost:8099 node e2e/profile.cjs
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
  await signIn(p, "0944 111 001");
  await p.getByRole("tab", { name: /حسابي/ }).click();
  await live(p, "ملفي كما يراه الأهل").click();
  await p.waitForTimeout(700);
  ok((await shown(p, /هكذا يرى الأهل ملفك/)) === 1, "the preview says what it is");
  ok((await live(p, "شارك ملفي").count()) === 1, "one button: share");
  ok((await live(p, "احجز حصة تجريبية").count()) === 0, "no booking on your own profile");
  await p.goBack();
  await p.waitForTimeout(400);
  await live(p, "باقتي").click();
  await p.waitForTimeout(600);
  ok((await shown(p, "محترف")) === 1, "Samer's plan is محترف");
  ok((await shown(p, /على خطة أسبوعية، بلا حد$/)) === 1, "with no student limit");
  ok((await live(p, "تواصل معنا").count()) === 1, "and one button: اتصل فينا");
  ok((await shown(p, /\$|ل\.س/)) === 0, "no prices in the app (PRD §19.8)");
  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
