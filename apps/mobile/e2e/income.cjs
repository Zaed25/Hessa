// 5d journey: Samer opens حسابي ← المدخول, reads this month, steps back a month, and opens
// a student who still owes. Run: BASE_URL=http://localhost:8099 node e2e/income.cjs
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
  await live(p, "المدخول").click();
  await p.waitForTimeout(600);
  ok((await shown(p, "كانون الأول ٢٠٢٦")) === 1, "opens on this month");
  ok((await shown(p, "المستحق")) === 1 && (await shown(p, "المقبوض")) === 1, "shows what's due and what came in");
  ok(await live(p, "الشهر التالي").isDisabled(), "no future months");
  await live(p, "الشهر السابق").click();
  await p.waitForTimeout(400);
  ok((await shown(p, "تشرين الثاني ٢٠٢٦")) === 1, "steps back to November");
  const owing = await p.locator('[role="button"]:not([inert] *)', { hasText: "ل.س" }).count();
  ok(owing >= 1, "lists students who still owe");
  await p.locator('[role="button"]:not([inert] *)', { hasText: "ل.س" }).first().click();
  await p.waitForTimeout(600);
  ok((await shown(p, /الحساب/)) >= 1, "a student opens their ledger");
  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
