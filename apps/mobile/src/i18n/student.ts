/** A student's own account (PRD §20). */
export const student = {
  myGuardian: "ولي أمري",
  linkTitle: "اربط أهلك",
  linkBody: "اكتب رقم موبايل أمك أو أبوك. بيوصلهم رابط، ولما يأكّدوا بيشوفوا مواعيدك وحسابك.",
  linkRequired: "قبل أول حجز لازم تربط أهلك.",
  guardianPhone: "رقم ولي أمرك",
  send: "ابعت الرابط",
  waiting: "بعتنا الرابط على ⁦{phone}⁩. لما يأكّدوا، بتقدر تحجز.",
  waitingAdult: "بعتنا الرابط على ⁦{phone}⁩.",
  changeNumber: "رقم تاني",
  linked: "أهلك مربوطين: {name}. بيشوفوا مواعيدك وحسابك.",
  adultNote: "عمرك ١٨ أو أكتر، فربط الأهل اختياري.",
  optionalNote: "ربط الأهل اختياري، بس بينصح فيه.",
  guardianWaiting: "{child} بدو يربط حسابو فيك. إذا أكّدت، بتشوف مواعيدو وحسابو.",
  linkedDone: "صار {child} مربوط فيك.",
  confirmLink: "أكّد · {child}",
} as const;
