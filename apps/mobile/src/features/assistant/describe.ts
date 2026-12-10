import type { AssistantAction, Clarification, TeacherIntent } from "@hessa/domain";
import { ar } from "../../i18n/ar";
import { fill, formatMoney } from "../../lib/format";

type NameOf = (studentId: string) => string;
/** "" for today; otherwise the lesson's day, so an older un-recorded lesson is never confirmed blind. */
export type WhenOf = (lessonId: string) => string;
const t = ar.assistant;

/** One action as the line the teacher reads before "ثبّت". */
export function describeAction(a: AssistantAction, nameOf: NameOf, whenOf: WhenOf): string {
  const name = nameOf(a.studentId);
  switch (a.kind) {
    case "record_attendance": {
      const line = fill(a.outcome === "done" ? t.action.done : t.action.absent, { name });
      const when = whenOf(a.lessonId);
      return when ? `${line} (${when})` : line;
    }
    case "log_payment":
      return fill(t.action.payment, { name, amount: formatMoney(a.amount) });
    case "write_note": {
      const lines = [fill(t.action.note, { name, covered: a.covered })];
      if (a.homework) lines.push(fill(t.action.homework, { homework: a.homework }));
      lines.push(t.action.noteSeenBy);
      return lines.join("\n");
    }
  }
}

/** Why something was not turned into an action, as a question or a short reason. */
export function describeQuestion(q: Clarification, nameOf: NameOf): string {
  switch (q.code) {
    case "which_student":
    case "unknown_student":
      return fill(t.question[q.code], { name: q.name });
    case "no_lesson_today":
    case "already_recorded":
    case "not_started":
      return fill(t.question[q.code], { name: nameOf(q.studentId) });
    case "amount_unclear":
      return fill(t.question.amount_unclear, { text: q.text });
    case "which_lesson":
    case "empty_note":
      return t.question[q.code];
  }
}

/** Something said that "ثبّت" will not write, in the teacher's own words (PRD §22.6). */
export function describeSkipped(i: TeacherIntent): string {
  switch (i.kind) {
    case "attendance":
      return fill(i.outcome === "done" ? t.action.done : t.action.absent, { name: i.who.name });
    case "payment":
      return fill(t.skippedPayment, { name: i.who.name, amount: i.amountText });
    case "note":
      return fill(t.skippedNote, { covered: i.covered });
  }
}
