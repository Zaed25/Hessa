// 5a journey: a parent opens حسابي, renames, turns a notice off, previews deleting the
// account, deletes it, and can't sign in to it again.
// Run: BASE_URL=http://localhost:8099 node e2e/account.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
// Screens a stack or the other role's tabs keep in the page are inert; only act on live ones.
const visible = (p, name) => p.getByRole("button", { name, exact: true }).and(p.locator(":not([inert] *)")).first();
const shown = (p, text) => p.getByText(text).locator("visible=true").count();

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0933 222 001");

  const tabs = await p.getByRole("tab").allInnerTexts();
  ok(tabs.includes("حسابي"), "the family has a حسابي tab");
  const clipped = await p.getByRole("tab").evaluateAll((els) => els.some((e) => [...e.querySelectorAll("*")].some((c) => c.scrollWidth > c.clientWidth + 1)));
  ok(!clipped, "six tab labels fit at 390px");
  await p.locator('[role="tab"]:not([inert] *)', { hasText: "حسابي" }).first().click();
  await p.waitForTimeout(500);

  await visible(p, "اسمي · رنا العلي").click();
  await p.getByLabel("الاسم").fill("  رنا   الحلبي ");
  await visible(p, "احفظ الاسم").click();
  await p.waitForTimeout(500);
  ok((await shown(p, "رنا الحلبي")) >= 1, "the new name is saved, spaces tidied");

  await visible(p, "الإشعارات · مفعّل").click();
  await p.getByRole("switch", { name: "ملاحظات الأستاذ" }).and(p.locator(":not([inert] *)")).click();
  await p.waitForTimeout(300);
  ok((await p.getByRole("switch", { name: "ملاحظات الأستاذ" }).isChecked()) === false, "a notice kind turns off at once");
  await p.goBack();
  await p.waitForTimeout(400);
  ok((await shown(p, "بعضها متوقف")) === 1, "حسابي shows that something is off");

  await visible(p, "احذف حسابي").click();
  await p.waitForTimeout(600);
  ok((await shown(p, /ستنتهي/)) === 1, "deleting shows the plans that will end first");
  ok((await shown(p, /الحساب مع/)) >= 1, "and the open balances");
  ok((await shown(p, /يبقى دفتر الحساب عند الأستاذ/)) === 1, "and says the ledger stays");
  await visible(p, "نعم، احذف حسابي").click();
  await p.getByText("أهلاً بك في حصّة").waitFor();
  ok(true, "the account is deleted and signed out");

  await p.getByLabel("رقم موبايلك").fill("0933 222 001");
  await visible(p, "أرسل لي الرمز").click();
  await p.getByLabel("الرمز الذي وصلك").fill("123456");
  await visible(p, "دخول").click();
  await p.waitForTimeout(700);
  ok((await shown(p, "أنا ولي أمر")) >= 1, "the same number now starts a new account: the old one can't sign in");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
