import type { TeacherIntent } from "./types";

/**
 * Real-sounding teacher sentences with the intents they must produce (docs/ai-plan.md,
 * dimension 9). Three uses: the mockup's scripted parser answers from this list, the tests
 * resolve every entry, and later every provider and prompt is scored against it.
 * Grow it with sentences from real teachers; aim for 50.
 */
export interface Phrase {
  said: string;
  intents: TeacherIntent[];
}

const who = (name: string) => ({ name });

export const TEACHER_PHRASES: Phrase[] = [
  { said: "شو عندي اليوم؟", intents: [{ kind: "show_day" }] },
  { said: "ما هو جدولي اليوم", intents: [{ kind: "show_day" }] },
  { said: "سامر غاب", intents: [{ kind: "attendance", who: who("سامر"), outcome: "student_absent" }] },
  { said: "سامر ما إجا اليوم", intents: [{ kind: "attendance", who: who("سامر"), outcome: "student_absent" }] },
  { said: "خلصت حصة أحمد", intents: [{ kind: "attendance", who: who("أحمد"), outcome: "done" }] },
  { said: "انتهت حصة لين", intents: [{ kind: "attendance", who: who("لين"), outcome: "done" }] },
  { said: "أحمد دفع ستمية", intents: [{ kind: "payment", who: who("أحمد"), amountText: "ستمية" }] },
  { said: "قبضت من لين ألف ومتين", intents: [{ kind: "payment", who: who("لين"), amountText: "ألف ومتين" }] },
  { said: "أهل سامر دفعوا ٢٤٠٠", intents: [{ kind: "payment", who: who("سامر"), amountText: "٢٤٠٠" }] },
  { said: "أحمد دفع ستين ألف قديم", intents: [{ kind: "payment", who: who("أحمد"), amountText: "ستين ألف قديم" }] },
  {
    said: "أحمد دفع ستمية وسامر غاب",
    intents: [
      { kind: "payment", who: who("أحمد"), amountText: "ستمية" },
      // The model may keep the «و» of «وسامر»; the rules resolve both, so score on resolved actions.
      { kind: "attendance", who: who("وسامر"), outcome: "student_absent" },
    ],
  },
  {
    said: "خلصت مع أحمد، أخدنا المعادلات والواجب تمارين الصفحة ٤٠",
    intents: [
      { kind: "attendance", who: who("أحمد"), outcome: "done" },
      { kind: "note", who: who("أحمد"), covered: "المعادلات", homework: "تمارين الصفحة ٤٠" },
    ],
  },
  { said: "أخدنا قانون نيوتن التاني", intents: [{ kind: "note", covered: "قانون نيوتن التاني" }] },
  {
    said: "ملاحظة للين: راجعنا الوحدة التالتة، والواجب كتابة موضوع",
    intents: [{ kind: "note", who: who("لين"), covered: "راجعنا الوحدة التالتة", homework: "كتابة موضوع" }],
  },
];
