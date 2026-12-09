// Round 4d journey (PRD §20): paying after each lesson. Rana sees Karim's finished lessons that
// still have an amount on جدولي, pays one in one tap, and Lama confirms it on the account.
// Run: BASE_URL=http://localhost:8097 node e2e/payment.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8097";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const shown = (p, text) => p.getByText(text).locator("visible=true").count();
const signOut = async (p) => {
  await p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();
  await p.getByRole("button", { name: "اطلع من الحساب", exact: true }).locator("visible=true").first().click();
  await p.waitForTimeout(500);
};

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلا بحصّة").waitFor();
  await signIn(p, "0933 222 001");
  await p.getByRole("tab", { name: /جدولي/ }).click();
  await p.waitForTimeout(600);
  ok((await shown(p, "حصص لسا ما اندفعت")) === 1, "جدولي lists finished lessons that still have an amount");
  const row = p.locator('[role="button"]:not([inert] *)', { hasText: "· لمى الصباغ ·" }).first();
  const rowLabel = await row.innerText();
  await row.click();
  await p.waitForTimeout(600);
  const pay = p.locator('[role="button"]:not([inert] *)', { hasText: /^دفعت / }).first();
  const payLabel = await pay.innerText();
  ok(rowLabel.includes(payLabel.replace("دفعت ", "")), `the lesson suggests that lesson's amount (${payLabel})`);
  await p.locator('[role="button"]:not([inert] *)', { hasText: /^شام كاش$/ }).first().click();
  await pay.click();
  await p.waitForTimeout(600);
  ok((await shown(p, /بتستنى تأكيد الأستاذ/)) === 1, "the payment is logged and waits for the teacher");

  await signOut(p);
  await signIn(p, "0944 111 004");
  await p.getByRole("tab", { name: /طلابي/ }).click();
  await p.waitForTimeout(500);
  await p.locator('[role="button"]:not([inert] *)', { hasText: "كريم" }).first().click();
  await p.waitForTimeout(500);
  await p.locator('[role="button"]:not([inert] *)', { hasText: /^الحساب$/ }).first().click();
  await p.waitForTimeout(600);
  const confirms = p.locator('[role="button"]:not([inert] *)', { hasText: /^وصلتني$/ });
  const before = await confirms.count();
  ok(before >= 1, "Lama sees payments waiting for her");
  await confirms.last().click();
  await p.waitForTimeout(600);
  ok((await confirms.count()) === before - 1, "Lama confirms one");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
