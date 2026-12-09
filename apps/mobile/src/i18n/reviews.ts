/** Ratings (round 5c): stars and a comment only (PRD §21). */
export const reviews = {
  title: "التقييم",
  prompt: "تمّت حصتان مع {teacher}. ما رأيك؟",
  rate: "قيّم",
  rateLabel: "قيّم {teacher}",
  edit: "عدّل تقييمك",
  starsLabel: "كم نجمة؟",
  star: "{count} من ٥",
  commentLabel: "تعليق (اختياري)",
  commentHint: "ما الذي أعجبك، وما الذي يحتاج إلى تحسين. يظهر في ملف الأستاذ دون اسمك.",
  send: "أرسل التقييم",
  section: "آراء الأهل",
  none: "لا توجد تعليقات بعد.",
} as const;
