// Shared G1 step: sign in with a number; the mockup takes any six digits as the code.
async function signIn(p, phone) {
  await p.getByLabel("رقم موبايلك").fill(phone);
  await p.getByRole("button", { name: "ابعتلي الرمز" }).click();
  await p.getByLabel("الرمز اللي وصلك").fill("123456");
  await p.getByRole("button", { name: "فوت", exact: true }).click();
  await p.waitForTimeout(700);
}
module.exports = { signIn };
