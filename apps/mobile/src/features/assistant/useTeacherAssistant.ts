import { resolveIntents, type AssistantAction, type AssistantPlan, type DayLesson, type RosterEntry, type TeacherIntent } from "@hessa/domain";
import { useState } from "react";
import { useRepos } from "../../data/provider";
import type { Repositories } from "../../data/repositories";
import { errorText } from "../../i18n/ar";

export type AssistantState =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "plan"; plan: AssistantPlan; intents: TeacherIntent[] }
  | { kind: "error"; code: "not_understood" | "unavailable" }
  | { kind: "saved"; failed: string[] };

export interface AssistantContext {
  teacherId: string;
  roster: RosterEntry[];
  today: DayLesson[];
}

/** Not said by the teacher, so the card shows them: cash (PRD §19, cash first) and an ordinary lesson. */
export const ASSISTANT_PAYMENT_METHOD = "cash";
export const ASSISTANT_NOTE_RATING = "good";

/** Runs one confirmed action through the same repositories the buttons use. */
async function run(repos: Repositories, teacherId: string, a: AssistantAction): Promise<string | undefined> {
  const r =
    a.kind === "record_attendance" ? await repos.lessons.record({ lessonId: a.lessonId, status: a.outcome })
    : a.kind === "log_payment" ? await repos.ledger.logPayment({ teacherId, studentId: a.studentId, amount: a.amount, method: ASSISTANT_PAYMENT_METHOD })
    : await repos.notes.save({ lessonId: a.lessonId, covered: a.covered, homework: a.homework ?? "", rating: ASSISTANT_NOTE_RATING });
  return r.ok ? undefined : r.error;
}

/**
 * The teacher's assistant: a sentence becomes a plan, the plan waits for "ثبّت", then each
 * action is written in order (a note after "خلصت" needs the lesson recorded first).
 */
export function useTeacherAssistant(ctx: AssistantContext) {
  const repos = useRepos();
  const [state, setState] = useState<AssistantState>({ kind: "idle" });

  const plan = (intents: TeacherIntent[]) => setState({ kind: "plan", intents, plan: resolveIntents(intents, ctx) });

  async function ask(text: string) {
    if (!text.trim()) return;
    setState({ kind: "busy" });
    const r = await repos.assistant.teacher(text);
    if (r.ok) plan(r.value);
    else setState({ kind: "error", code: r.error });
  }

  /** "أيّ أحمد؟": the picked student is pinned by id, so even identical names resolve. */
  function choose(said: string, studentId: string) {
    if (state.kind !== "plan") return;
    plan(state.intents.map((i) => ("who" in i && i.who?.name === said ? { ...i, who: { name: said, id: studentId } } : i)));
  }

  async function confirm() {
    if (state.kind !== "plan") return;
    const actions = state.plan.actions;
    setState({ kind: "busy" });
    const failed: string[] = [];
    for (const a of actions) {
      const error = await run(repos, ctx.teacherId, a);
      if (error) failed.push(errorText(error));
    }
    setState({ kind: "saved", failed });
  }

  return { state, ask, choose, confirm, reset: () => setState({ kind: "idle" }) };
}
