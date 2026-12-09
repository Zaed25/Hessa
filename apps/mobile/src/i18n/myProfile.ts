/** T12 and T13 (round 5e): the teacher's own profile as families see it, and their plan. */
export const myProfile = {
  title: "ملفي",
  previewLink: "ملفي كما يراه الأهل",
  previewNote: "هكذا يرى الأهل ملفك. لتعديل أي شيء، ارجع إلى «حسابي».",
  share: "شارك ملفي",
  shareMessage: "هذا ملفي على حصّة، يمكنك حجز حصة تجريبية من هنا: {link}",
  tierTitle: "باقتي",
  free: "أساسي (مجاناً)",
  pro: "محترف",
  usedOf: "{used} من {limit} طلاب على خطة أسبوعية",
  usedPro: "{used} طلاب على خطة أسبوعية، بلا حد",
  near: "بقي لك طالب واحد. الحصص التجريبية لا تُحتسب.",
  atLimit: "وصلت إلى الحد. لا يمكنك إرسال عرض خطة جديد، وتبقى الخطط السارية كما هي.",
  includes: "ما تتضمنه",
  freeHas: ["ملف عام", "٣ طلاب على خطة أسبوعية", "التقويم والطلبات", "الدفتر المالي"],
  // The ledger is free for everyone (PRD §17.3), so it is not a Pro feature.
  proHas: ["طلاب بلا حدود", "التقارير الشهرية للأهل", "تذكير عبر واتساب", "أولوية في البحث"],
  contactNote: "تريد تغيير باقتك أو لديك سؤال؟ تواصل معنا وسنرتبها معاً.",
  contact: "تواصل معنا",
} as const;
