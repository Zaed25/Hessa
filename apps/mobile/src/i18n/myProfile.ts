/** T12 and T13 (round 5e): the teacher's own profile as families see it, and their plan. */
export const myProfile = {
  title: "ملفي",
  previewLink: "ملفي متل ما بيشوفو الأهل",
  previewNote: "هيك بيشوفوا الأهل ملفك. لتعدّل شي، ارجع لـ«حسابي».",
  share: "شارك ملفي",
  shareMessage: "هاد ملفي على حصّة، فيك تحجز حصة تجريبية من هون: {link}",
  tierTitle: "باقتي",
  free: "أساسي (مجاناً)",
  pro: "محترف",
  usedOf: "{used} من {limit} طلاب على خطة أسبوعية",
  usedPro: "{used} طلاب على خطة أسبوعية، بلا حد",
  near: "باقيلك طالب واحد. الحصص التجريبية ما بتنحسب.",
  atLimit: "وصلت للحد. ما فيك تبعت عرض خطة جديد، والخطط الشغّالة بتضل متل ما هي.",
  includes: "شو فيها",
  freeHas: ["ملف عام", "٣ طلاب على خطة أسبوعية", "التقويم والطلبات", "الدفتر المالي"],
  // The ledger is free for everyone (PRD §17.3), so it is not a Pro feature.
  proHas: ["طلاب بلا حدود", "التقارير الشهرية للأهل", "تذكير واتساب", "أولوية بالبحث"],
  contactNote: "بدك تغيّر باقتك أو عندك سؤال؟ احكي معنا ومنرتبها سوا.",
  contact: "اتصل فينا",
} as const;
