import type { AssistantAction, Clarification } from "@hessa/domain";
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
      const line = fill(t.action.note, { name, covered: a.covered });
      return a.homework ? `${line}\n${fill(t.action.homework, { homework: a.homework })}` : line;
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
