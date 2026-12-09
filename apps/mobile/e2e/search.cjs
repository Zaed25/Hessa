// G3 journey: a family narrows the search, gets nothing, widens it, and sees teachers again.
// Run: BASE_URL=http://localhost:8099 node e2e/search.cjs
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};
const visible = (p, name) => p.getByRole("button", { name, exact: true }).locator("visible=true").first();
const count = async (p) => {
  const t = await p.getByText(/أساتذة مناسبون|أستاذ واحد مناسب/).locator("visible=true").first().textContent().catch(() => "");
  return t;
};

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(B + "/search");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  await signIn(p, "0933 222 001");
  await p.waitForTimeout(800);
  const before = await count(p);
  ok(before.length > 0, "search lists teachers before any filter: " + before);

  await visible(p, "فلاتر").click();
  await p.getByRole("button", { name: /^حتى/ }).locator("visible=true").first().click();
  await visible(p, "أستاذة").click();
  await visible(p, "الموثّقون فقط").click();
  await p.waitForTimeout(600);
  ok((await p.getByText("لم نجد أستاذاً مناسباً الآن").count()) === 1, "narrowed too far shows the empty state");
  ok((await visible(p, "تواصل معنا").count()) === 1, "the empty state offers اتصل فينا");
  await visible(p, "وسّع البحث").click();
  await p.waitForTimeout(600);
  ok((await count(p)) === before, "وسّع البحث clears the filters and the teachers come back");

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
