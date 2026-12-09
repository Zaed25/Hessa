// Shared G1 step: sign in with a number; the mockup takes any six digits as the code.
async function signIn(p, phone) {
  await p.getByLabel("رقم موبايلك").fill(phone);
  await p.getByRole("button", { name: "أرسل لي الرمز" }).click();
  await p.getByLabel("الرمز الذي وصلك").fill("123456");
  await p.getByRole("button", { name: "دخول", exact: true }).click();
  await p.waitForTimeout(700);
}
module.exports = { signIn };
