import type { Repositories } from "../repositories";
import { hooks, names, type Draft } from "./notice-hooks";
import { noticeRuleSets } from "./notice-rules";
import type { MemoryStore } from "./store";

const { HREF } = noticeRuleSets;

/** Lessons: a family cancelling tells the teacher; a teacher's day off tells each family (T4). */
function lessonRules(repos: Repositories, store: MemoryStore): Pick<Repositories, "lessons" | "teachers"> {
  const n = names(store);
  const cancelled = (_: unknown, __: unknown, [lessonId]: [string]): Draft[] => {
    const l = store.state.lessons.find((x) => x.id === lessonId);
    if (!l) return [];
    const params = { child: n.child(l.studentId), teacher: n.teacher(l.teacherId), when: String(l.start) };
    // The rest of the family hears too (a minor cancelling is seen by the guardian).
    return [
      { to: [l.teacherId], kind: "lessons", key: "lessonCancelled", params, href: HREF.day },
      { to: n.family(l.studentId), kind: "lessons", key: "lessonCancelledFamily", params, href: HREF.schedule },
    ];
  };
  // addHoliday returns a count only, so the newly cancelled lessons are found by comparing before and after.
  const addHoliday: Repositories["teachers"]["addHoliday"] = async (input) => {
    const before = new Set(store.state.lessons.filter((l) => l.holiday).map((l) => l.id));
    const actor = store.state.session;
    const result = await repos.teachers.addHoliday(input);
    if (!result.ok) return result;
    const hit = store.state.lessons.filter((l) => l.holiday && !before.has(l.id));
    hooks.post(store, actor, hit.map((l) => ({
      to: n.family(l.studentId), kind: "lessons", key: "dayOff",
      params: { teacher: n.teacher(l.teacherId), child: n.child(l.studentId), when: String(l.start) }, href: HREF.schedule,
    })));
    return result;
  };
  return {
    lessons: { ...repos.lessons, cancelByFamily: hooks.after(store, repos.lessons.cancelByFamily, cancelled) },
    teachers: { ...repos.teachers, addHoliday },
  };
}

/** A family or student deleting their account: each teacher whose plan ended hears why (PRD §16.11). */
function accountRules(repos: Repositories, store: MemoryStore): Pick<Repositories, "account"> {
  const n = names(store);
  const deleteAccount: Repositories["account"]["deleteAccount"] = async () => {
    const actor = store.state.session;
    const mine = actor?.role === "student" ? [actor.userId] : store.state.students.filter((s) => s.guardianId === actor?.userId).map((s) => s.id);
    const running = store.state.plans.filter((p) => mine.includes(p.studentId) && (p.status === "active" || p.status === "paused"));
    const result = await repos.account.deleteAccount();
    if (!result.ok) return result;
    const key = actor?.role === "student" ? "studentLeft" : "familyLeft";
    hooks.post(store, actor, running.flatMap((p): Draft[] => [
      { to: [p.teacherId], kind: "plans", key, params: { child: n.child(p.studentId) }, href: HREF.teacherPlans },
      // A student leaving: a linked guardian learns the plan ended (their record stays).
      { to: n.family(p.studentId), kind: "plans", key: "planEnded", params: { child: n.child(p.studentId), teacher: n.teacher(p.teacherId) }, href: HREF.familyPlans },
    ]));
    return result;
  };
  return { account: { ...repos.account, deleteAccount } };
}

/** Every notice rule, applied over the plain repositories. */
export function noticeRules(repos: Repositories, store: MemoryStore): Partial<Repositories> {
  const { trialRules, planRules, moneyRules } = noticeRuleSets;
  return {
    trials: { ...repos.trials, ...trialRules(repos, store) },
    plans: { ...repos.plans, ...planRules(repos, store) },
    ...moneyRules(repos, store),
    ...lessonRules(repos, store),
    ...accountRules(repos, store),
  };
}
