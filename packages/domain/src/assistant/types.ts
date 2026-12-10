/**
 * What the assistant understood from one sentence (docs/ai-plan.md). The language model only
 * ever produces these; it never executes anything. The app validates them with Zod at the
 * boundary, then these rules resolve them against the teacher's own data, locally.
 */

/**
 * A person as the teacher said it ("أحمد"). Names are resolved here, never by the model.
 * `id` is set only after the teacher picked one student from "أيّ أحمد؟".
 */
export type Mention = { name: string; id?: string };

export type TeacherIntent =
  /** "سامر غاب" / "خلصت حصة أحمد" */
  | { kind: "attendance"; who: Mention; outcome: "done" | "student_absent" }
  /** "أحمد دفع ستمية": the amount is the spoken text, read by parseSpokenAmount. */
  | { kind: "payment"; who: Mention; amountText: string }
  /** "أخدنا المعادلات، والواجب تمارين ٥" after a lesson. */
  | { kind: "note"; who?: Mention; covered: string; homework?: string }
  /** "شو عندي اليوم؟": a read, no confirmation needed. */
  | { kind: "show_day" };

/** A student on the teacher's roster, as the resolver sees it. */
export interface RosterEntry {
  id: string;
  name: string;
}

/**
 * A lesson the teacher may be talking about: today's, plus earlier ones still waiting to be
 * recorded. In time order.
 */
export interface DayLesson {
  id: string;
  studentId: string;
  /**
   * open: started and not recorded yet. upcoming: not started (only apologising is possible).
   * done: it happened (a note can follow). closed: absent or cancelled.
   */
  state: "open" | "upcoming" | "done" | "closed";
}

/** One write, ready for the confirmation card. Executed only after "ثبّت". */
export type AssistantAction =
  | { kind: "record_attendance"; lessonId: string; studentId: string; outcome: "done" | "student_absent" }
  | { kind: "log_payment"; studentId: string; amount: number }
  | { kind: "write_note"; lessonId: string; studentId: string; covered: string; homework?: string };

/** Why one intent could not become an action. The app maps each code to a question or message. */
export type Clarification =
  | { code: "which_student"; name: string; candidates: string[] }
  | { code: "unknown_student"; name: string }
  | { code: "no_lesson_today"; studentId: string }
  | { code: "already_recorded"; studentId: string }
  | { code: "not_started"; studentId: string }
  | { code: "amount_unclear"; text: string }
  | { code: "which_lesson" }
  | { code: "empty_note" };

/** The whole sentence, resolved: what to confirm, what to ask, and whether to just show the day. */
export interface AssistantPlan {
  actions: AssistantAction[];
  questions: Clarification[];
  showDay: boolean;
}
