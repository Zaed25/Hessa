/**
 * الأخبار (round 5b). Each key is a notice the repositories write; the wording avoids "he/she"
 * because a teacher may be أ. or آنسة. {when} is a time, formatted on screen.
 */
export const notices = {
  title: "الأخبار",
  bell: "الأخبار",
  bellCount: "الأخبار، {count} جديد",
  empty: "ما في أخبار لسا",
  emptyBody: "لما يصير شي بيخصك، بيبين هون.",
  isNew: "جديد",
  keys: {
    guardianAsked: "في طلب حصة تجريبية بالبيت لـ{child}، وبدو موافقتك.",
    trialNew: "وصل طلب حصة تجريبية جديد لـ{child}.",
    trialAccepted: "انقبلت حصة {child} التجريبية مع {teacher}.",
    trialCountered: "في وقت تاني مقترح لحصة {child} مع {teacher}.",
    trialDeclined: "ما انقبلت حصة {child} التجريبية مع {teacher}.",
    trialNewFamily: "انبعت طلب حصة تجريبية لـ{child} مع {teacher}.",
    trialChosenFamily: "انحسم وقت حصة {child} التجريبية مع {teacher}.",
    guardianDeclined: "ولي الأمر ما وافق على طلب حصة {child} بالبيت مع {teacher}.",
    lessonCancelledFamily: "انلغت حصة {child} مع {teacher} {when}.",
    studentLeft: "انحذف حساب {child}، فانتهت الخطة.",
    trialChosen: "انحسم وقت الحصة التجريبية مع {child}.",
    planOffered: "وصل عرض خطة لـ{child} من {teacher}.",
    priceChanged: "تغيّر سعر خطة {child} مع {teacher}.",
    planAccepted: "انقبلت خطة {child}.",
    planDeclined: "انرفض عرض خطة {child}.",
    planPaused: "توقفت خطة {child} مع {teacher} مؤقتاً.",
    planEnded: "انتهت خطة {child} مع {teacher}.",
    noteNew: "وصلت ملاحظة جديدة عن {child} من {teacher}.",
    paymentLogged: "انسجلت دفعة بحساب {child} مع {teacher}، وبتستنى التأكيد.",
    paymentConfirmed: "تأكّدت دفعة {child} مع {teacher}.",
    paymentRejected: "ما تأكّدت دفعة {child} مع {teacher}. السبب بالحساب.",
    lessonCancelled: "انلغت حصة {child} {when}.",
    dayOff: "انلغت حصة {child} {when} لأنو {teacher} بإجازة. بلا أي رسم.",
    familyLeft: "انحذف حساب عيلة {child}، فانتهت الخطة.",
  } as Record<string, string>,
} as const;
