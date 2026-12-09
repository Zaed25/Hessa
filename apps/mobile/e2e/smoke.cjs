// Round-1 journeys in a real browser against the web export.
// Run: pnpm --filter @hessa/mobile export:web && node e2e/serve.cjs & BASE_URL=http://localhost:8099 node e2e/smoke.cjs
// The mockup keeps data in memory, so each journey navigates by clicking, never by reloading.
const { chromium } = require("playwright");
const { signIn } = require("./sign-in.cjs");
const B = process.env.BASE_URL ?? "http://localhost:8099";
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("PASS:", msg);
};

// Tabs keep hidden screens mounted (and inert), so pick the demo button of the active screen.
const openDemo = (p) => p.locator('[role="button"]:not([inert] *)', { hasText: "تجريب" }).first().click();

async function asTeacher(p) {
  await openDemo(p);
  await p.getByRole("button", { name: "أ. سامر (أستاذ رياضيات)" }).locator("visible=true").first().click();
  await p.waitForTimeout(600);
}

async function asGuardian(p) {
  await openDemo(p);
  await p.getByRole("button", { name: "رنا (ولي أمر كريم وسلمى)" }).locator("visible=true").first().click();
  await p.waitForTimeout(600);
}

async function advance(p, label) {
  await openDemo(p);
  await p.getByRole("button", { name: label }).locator("visible=true").first().click();
  await p.goBack();
  await p.waitForTimeout(400);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const started = Date.now();

  // G4 → G5 → G6 → G7: Salma books a maths trial with Samer.
  await p.goto(B + "/");
  await p.getByText("أهلاً بك في حصّة").waitFor();
  ok((await p.getByText("أهلاً بك في حصّة").count()) === 1, "the app opens on the welcome screen (G1)");
  await signIn(p, "0933 222 001");
  ok((await p.getByText("كريم").count()) >= 1, "Rana's number signs her in to أبنائي");
  await p.getByRole("tab", { name: /البحث/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "سلمى · بكالوريا علمي" }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText("أقرب وقت: اليوم ٦:٤٥ م").count()) === 1, "search shows Samer's first free time (PRD 16.2 example)");
  await p.getByRole("button", { name: "سامر الحلبي" }).click();
  await p.getByRole("button", { name: "احجز حصة تجريبية" }).last().click();
  await p.waitForTimeout(500);
  ok((await p.getByRole("button", { name: "٦:٣٠ م" }).count()) === 0, "18:30 is not offered (inside the gap)");
  ok((await p.getByText("أين الحصة؟").count()) === 1, "a teacher with two places asks where the lesson is");
  // Tuesday, so it does not clash with Rami's Sunday request accepted later.
  await p.getByRole("button", { name: "الثلاثاء ٨ كانون الأول" }).click();
  await p.getByRole("button", { name: "٤:٠٠ م" }).click();
  ok((await p.getByText("عند الإلغاء قبل أقل من ٢٤ ساعة: ١٥٠ ل.س").count()) === 1, "late fee preview is half of 300");
  await p.getByRole("button", { name: "أرسل الطلب" }).click();
  await p.waitForTimeout(600);
  ok((await p.getByText("بانتظار رد الأستاذ").count()) >= 1, "new request is pending in G7");
  ok((await p.getByText(/مرّ يوم دون رد/).count()) === 1, "after a day without an answer the family is told it can look elsewhere (PRD §19.3)");
  const bookingSeconds = (Date.now() - started) / 1000;

  // Same child, same teacher and subject: allowed again (PRD §19.3).
  await p.getByRole("tab", { name: /البحث/ }).click();
  await p.getByRole("button", { name: "سلمى · بكالوريا علمي" }).click();
  await p.getByRole("button", { name: "سامر الحلبي" }).click();
  await p.getByRole("button", { name: "احجز حصة تجريبية" }).last().click();
  await p.waitForTimeout(400);
  ok((await p.getByText(/أخذ حصة تجريبية/).count()) === 0, "a second first lesson with the same teacher is not blocked");

  // T3: Samer accepts Rami at Sunday 16:00; Dana (16:30) closes as time taken.
  await asTeacher(p);
  await p.getByRole("tab", { name: /الطلبات/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: "قبول" }).first().click();
  await p.waitForTimeout(500);
  ok((await p.getByText("حُجز هذا الوقت").count()) >= 1, "clashing request closes as time taken");

  // Countered request: Samer offers one other time on Salma's request.
  await p.getByRole("button", { name: "اقترح وقتاً آخر" }).first().click();
  await p.getByRole("button", { name: "٧:٠٠ م" }).first().click();
  await p.getByRole("button", { name: "أرسل الوقت" }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("بانتظار موافقة الأهل على الوقت الذي اقترحته").count()) === 1, "counter-offer sent");

  // T2: record an unrecorded lesson → charge 600.
  await p.getByRole("tab", { name: /يومي/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "تمّت" }).first().click();
  await p.waitForTimeout(300);
  ok((await p.getByText("سُجّلت. أُضيف ٦٠٠ ل.س إلى الحساب.").count()) === 1, "recording a lesson adds its price to the ledger");
  ok((await p.getByRole("button", { name: "اعتذرتُ" }).count()) === 0, "\"اعتذرتُ\" stays behind ⋯ (PRD §19.7)");

  // G7: Salma picks one of the offered times.
  await asGuardian(p);
  await p.getByRole("tab", { name: /طلباتي/ }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("اقترح الأستاذ وقتاً آخر").count()) >= 1, "family sees the counter-offer");

  // Clock: 12 hours later Reem's offered time (Monday) is still open: no reply clocks (PRD §19.3).
  await advance(p, "+ ١٢ ساعة");
  ok((await p.getByText("اقترح الأستاذ وقتاً آخر").count()) >= 1, "Reem's Monday time stays open after 12h");
  // Samer offered 19:00 today: that time has now passed, so his offer closes by itself.
  ok((await p.getByText("انتهت مهلة الوقت الذي اقترحه الأستاذ").count()) === 1, "an offered time that has passed closes the request");

  // Round 2 — G10: Rana accepts Basel's English plan for Karim; G8 shows its lessons.
  await p.getByRole("tab", { name: /الخطط/ }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText("عرض جديد").count()) === 1, "family sees the new plan offer");
  await p.getByRole("button", { name: "قبول الخطة" }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText("عرض جديد").count()) === 0, "offer accepted");
  await p.getByRole("tab", { name: /جدولي/ }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText("إنكليزي · باسل عيسى").count()) >= 1, "accepted plan's lessons appear in the family week");

  // T7: Samer offers Yara a Saturday plan; 16:00 clashes with Lian, 19:00 fits.
  await asTeacher(p);
  await p.getByRole("tab", { name: /الخطط/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: "أرسل عرض خطة" }).first().click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: "السبت", exact: true }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/تعارض:/).count()) === 1, "clashing Saturday 16:00 is flagged before sending");
  ok(await p.getByRole("button", { name: "أرسل العرض" }).isDisabled(), "and sending is blocked");
  await p.getByRole("button", { name: "٧:٠٠ م" }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/تعارض:/).count()) === 0, "19:00 has no clash");
  await p.getByRole("button", { name: "أرسل العرض" }).click();
  await p.waitForTimeout(600);
  ok((await p.getByText("عرض جديد").count()) === 1, "offer sent and listed");

  // Price change and pause on running plans.
  await p.getByRole("button", { name: "تعديل الخطة" }).first().click();
  await p.getByRole("button", { name: "غيّر السعر" }).first().click();
  await p.getByLabel("السعر الجديد").fill("700");
  await p.waitForTimeout(500);
  ok((await p.getByText(/سيتغير سعر .* حصص من ٦٠٠ ل.س إلى ٧٠٠ ل.س/).count()) === 1, "the teacher sees which lessons change before sending");
  await p.getByRole("button", { name: "اعتمد السعر الجديد" }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText(/أصبح السعر ٧٠٠ .*وأُبلغ الأهل/).count()) === 1, "price change applies at once and the family is told");
  ok((await p.getByRole("button", { name: "إنهاء الخطة" }).count()) === 0, "pause and end stay behind ⋯ (PRD §19.7)");
  await p.getByRole("button", { name: "تعديل الخطة" }).first().click();
  await p.getByRole("button", { name: "إيقاف مؤقت" }).first().click();
  await p.getByRole("button", { name: "أسبوع", exact: true }).click();
  await p.waitForTimeout(500);
  ok((await p.getByText("متوقفة مؤقتاً").count()) >= 1, "plan paused");

  // Round 2b — T8: a note on the lesson Samer recorded earlier; T6 and the ledger show it.
  await p.getByRole("tab", { name: /يومي/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "اكتب ملاحظة · ليان" }).first().click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "ممتاز" }).click();
  await p.getByLabel("ماذا شُرح؟").fill("التكامل بالتجزئة");
  await p.getByLabel("الواجب").fill("تمارين ٤ و٥");
  await p.getByRole("button", { name: "احفظ" }).click();
  await p.waitForTimeout(500);
  await p.getByRole("tab", { name: /طلابي/ }).click();
  await p.waitForTimeout(400);
  await p.locator('[role="button"]:not([inert] *)', { hasText: "ليان" }).first().click();
  await p.waitForTimeout(400);
  ok((await p.getByText("التكامل بالتجزئة").count()) === 1, "note saved and shown on the student page (T6)");
  await p.getByRole("button", { name: "الحساب" }).last().click();
  await p.waitForTimeout(400);
  ok((await p.getByText("المتبقي لك ٢٬٤٠٠ ل.س").locator("visible=true").count()) >= 1, "teacher sees what the family owes");
  ok((await p.getByRole("button", { name: "اتصل بأهل ليان" }).locator("visible=true").count()) >= 1, "the teacher can call the guardian from the account (PRD §19.6)");

  // G12: Rana withdraws her pending payment to Lama, then logs a new one.
  await asGuardian(p);
  await p.getByRole("tab", { name: /أبنائي/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /الحساب · لمى الصباغ/ }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("٨٠٠ ل.س بانتظار تأكيد الأستاذ").count()) === 1, "pending payment shown apart from the balance");
  ok((await p.getByRole("button", { name: "اتصل بـلمى الصباغ" }).locator("visible=true").count()) >= 1, "the family can call the teacher instead of disputing (PRD §19.2)");
  await p.getByRole("button", { name: "خيارات أكثر" }).first().click();
  await p.getByRole("button", { name: "اسحب الدفعة" }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /التفاصيل/ }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("سُحبت الدفعة").count()) === 1, "withdrawn payment stays in the history");
  await p.getByRole("button", { name: "دفعت" }).click();
  ok((await p.getByLabel("المبلغ").inputValue()) !== "", "the amount starts with what is left");
  await p.getByLabel("المبلغ").fill("400");
  await p.getByRole("button", { name: "سجّل", exact: true }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("٤٠٠ ل.س بانتظار تأكيد الأستاذ").count()) === 1, "new family payment waits for the teacher");
  await p.goBack();
  await p.waitForTimeout(400);

  // G9: cancelling a lesson two days away is free, and says so before confirming.
  await p.getByRole("tab", { name: /جدولي/ }).click();
  await p.waitForTimeout(400);
  await p.locator('[role="button"]:not([inert] *)', { hasText: "رياضيات · لمى الصباغ" }).first().click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "ألغِ الحصة" }).click();
  ok((await p.getByText("إن ألغيتها الآن: بلا رسوم.").count()) === 1, "free cancellation is stated before confirming");
  await p.getByRole("button", { name: "نعم، ألغِها" }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("ملغاة", { exact: true }).count()) === 1, "lesson cancelled");

  // Round 3 — teacher first (PRD §19.4): Samer adds Nour with Rana's number; Rana opens the link and confirms.
  await asTeacher(p);
  await p.getByRole("tab", { name: /طلابي/ }).click();
  await p.waitForTimeout(400);
  const addStarted = Date.now();
  await p.getByRole("button", { name: "أضف طالباً" }).locator("visible=true").first().click();
  await p.waitForTimeout(400);
  await p.getByLabel("اسم الطالب").fill("نور");
  await p.getByLabel("موبايل ولي الأمر").fill("123");
  await p.getByRole("button", { name: "أضفه" }).click();
  await p.waitForTimeout(300);
  ok((await p.getByText(/اكتب رقم موبايل سورياً صحيحاً/).count()) === 1, "a wrong number is refused before anything is saved");
  await p.getByLabel("موبايل ولي الأمر").fill("0933 222 001");
  await p.getByRole("button", { name: "أضفه" }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("أُضيف نور").count()) === 1 && (await p.getByRole("button", { name: "شارك الرابط" }).count()) === 1, "student added, link ready to share");
  const addSeconds = (Date.now() - addStarted) / 1000;
  await p.getByRole("button", { name: "تم", exact: true }).click();
  await p.waitForTimeout(400);
  ok((await p.getByText("بانتظار أن يفتح ولي الأمر الرابط").locator("visible=true").count()) >= 1, "the student waits for the guardian in the list");

  await asGuardian(p);
  ok((await p.getByText("نور · بكالوريا علمي").count()) === 0, "the child is not in the family before the link is opened");
  ok((await p.getByText(/أضاف سامر الحلبي نور. أكّد/).count()) === 1, "the waiting link also shows on أبنائي");
  await openDemo(p);
  await p.getByRole("button", { name: "افتح رابط نور" }).locator("visible=true").first().click();
  await p.waitForTimeout(600);
  ok((await p.getByText("أضاف سامر الحلبي نور", { exact: true }).count()) === 1, "the guardian sees who added which child");
  await p.getByRole("button", { name: "نعم، أؤكّد" }).click();
  await p.waitForTimeout(600);
  ok((await p.getByText("نور · بكالوريا علمي").locator("visible=true").count()) === 1, "after confirming, the child is on the family's home (أبنائي)");
  console.log(`adding a student took ${addSeconds.toFixed(1)}s in automation (the 90s target is for real teachers)`);

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  console.log(`booking journey took ${bookingSeconds.toFixed(1)}s in automation (the 60s target is for real parents)`);
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
