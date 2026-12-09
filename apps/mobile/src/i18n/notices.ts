/**
 * الأخبار (round 5b). Each key is a notice the repositories write; the wording avoids "he/she"
 * because a teacher may be أ. or آنسة. {when} is a time, formatted on screen.
 */
export const notices = {
  title: "الأخبار",
  bell: "الأخبار",
  bellCount: "الأخبار، {count} جديد",
  empty: "لا توجد أخبار بعد",
  emptyBody: "عندما يحدث ما يخصك، سيظهر هنا.",
  isNew: "جديد",
  keys: {
    guardianAsked: "يوجد طلب حصة تجريبية في البيت لـ{child}، ويحتاج إلى موافقتك.",
    trialNew: "وصل طلب حصة تجريبية جديد لـ{child}.",
    trialAccepted: "قُبلت حصة {child} التجريبية مع {teacher}.",
    trialCountered: "يوجد وقت آخر مقترح لحصة {child} مع {teacher}.",
    trialDeclined: "لم تُقبل حصة {child} التجريبية مع {teacher}.",
    trialNewFamily: "أُرسل طلب حصة تجريبية لـ{child} مع {teacher}.",
    trialChosenFamily: "تحدّد وقت حصة {child} التجريبية مع {teacher}.",
    guardianDeclined: "لم يوافق ولي الأمر على طلب حصة {child} في البيت مع {teacher}.",
    lessonCancelledFamily: "أُلغيت حصة {child} مع {teacher} {when}.",
    studentLeft: "حُذف حساب {child}، فانتهت الخطة.",
    trialChosen: "تحدّد وقت الحصة التجريبية مع {child}.",
    planOffered: "وصل عرض خطة لـ{child} من {teacher}.",
    priceChanged: "تغيّر سعر خطة {child} مع {teacher}.",
    planAccepted: "قُبلت خطة {child}.",
    planDeclined: "رُفض عرض خطة {child}.",
    planPaused: "توقفت خطة {child} مع {teacher} مؤقتاً.",
    planEnded: "انتهت خطة {child} مع {teacher}.",
    noteNew: "وصلت ملاحظة جديدة عن {child} من {teacher}.",
    paymentLogged: "سُجّلت دفعة في حساب {child} مع {teacher}، وهي بانتظار التأكيد.",
    paymentConfirmed: "تأكّدت دفعة {child} مع {teacher}.",
    paymentRejected: "لم تتأكّد دفعة {child} مع {teacher}. السبب في الحساب.",
    lessonCancelled: "أُلغيت حصة {child} {when}.",
    dayOff: "أُلغيت حصة {child} {when} لأن {teacher} في إجازة. بلا أي رسوم.",
    familyLeft: "حُذف حساب عائلة {child}، فانتهت الخطة.",
  } as Record<string, string>,
} as const;
