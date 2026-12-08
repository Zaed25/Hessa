import { chargeEntryFor, fromLocal } from "@hessa/domain";
import type { LedgerRecord, Lesson, ProgressNote, Teacher } from "../../types";

/** A charge for every lesson that happened, written when it ended, as recording would have. */
export function seedLedger(lessons: Lesson[], teachers: Teacher[]): LedgerRecord[] {
  const charges = lessons.flatMap((lesson) => {
    const policy = teachers.find((t) => t.id === lesson.teacherId)?.policy ?? "half";
    const draft = chargeEntryFor({ status: lesson.status, price: lesson.price, policy, lessonId: lesson.id, now: lesson.end });
    return draft ? [{ ...draft, id: `c-${lesson.id}`, teacherId: lesson.teacherId, studentId: lesson.studentId }] : [];
  });
  const payments: LedgerRecord[] = [
    // Samer was paid in cash for Lian and logged it himself: confirmed at once.
    { id: "pay-lian-1", teacherId: "t-samer", studentId: "s-lian", kind: "payment", amount: -120_000, status: "confirmed", createdBy: "teacher", method: "cash", at: fromLocal("2026-12-01", 19 * 60) },
    // Rana paid Lama by Sham Cash and logged it; Lama has not confirmed yet.
    { id: "pay-karim-1", teacherId: "t-lama", studentId: "s-karim", kind: "payment", amount: -80_000, status: "pending", createdBy: "family", method: "sham_cash", at: fromLocal("2026-12-04", 20 * 60) },
  ];
  return [...charges, ...payments];
}

export function seedNotes(lessons: Lesson[]): ProgressNote[] {
  const karim = lessons.filter((l) => l.studentId === "s-karim" && l.status === "done" && l.teacherId === "t-lama").slice(-2);
  const texts = [
    { covered: "المعادلات من الدرجة الأولى", homework: "تمارين صفحة ٤٢", rating: "good" as const },
    { covered: "المعادلات من الدرجة الأولى: مسائل كلامية", homework: "ورقة العمل اللي بالدفتر", rating: "needs_work" as const },
  ];
  return karim.map((lesson, i) => ({ id: `n-${lesson.id}`, lessonId: lesson.id, teacherId: lesson.teacherId, studentId: lesson.studentId, at: lesson.end, ...texts[i % texts.length]! }));
}
