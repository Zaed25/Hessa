import { useState } from "react";
import type { Result } from "@hessa/domain";
import { useQuery, useRepos } from "../../data/provider";
import type { PlanActionError, Repositories } from "../../data/repositories";

export function useFamilyPlans(guardianId: string) {
  return useQuery(`family-plans:${guardianId}`, async (repos) => {
    const [children, teachers, offerings, subjects] = await Promise.all([
      repos.students.byGuardian(guardianId),
      repos.teachers.list(),
      repos.teachers.offerings(),
      repos.catalog.subjects(),
    ]);
    const plans = await repos.plans.forStudents(children.map((c) => c.id));
    const previews = await Promise.all(plans.map(async (p) => [p.id, await repos.plans.previewPrice(p.id)] as const));
    return { plans, children, teachers, offerings, subjects, previews: new Map(previews) };
  });
}

export function useTeacherPlans(teacherId: string) {
  return useQuery(`teacher-plans:${teacherId}`, async (repos) => {
    const [plans, offerings, subjects, trials] = await Promise.all([
      repos.plans.forTeacher(teacherId),
      repos.teachers.offerings(teacherId),
      repos.catalog.subjects(),
      repos.trials.forTeacher(teacherId),
    ]);
    const students = await Promise.all([...new Set([...plans.map((p) => p.studentId), ...trials.map((t) => t.studentId)])].map((id) => repos.students.get(id)));
    // Students whose trial happened and who have no running or offered plan yet.
    const running = new Set(plans.filter((p) => ["offered", "active", "paused"].includes(p.status)).map((p) => p.studentId));
    const candidates = trials.filter((t) => t.lessonStatus === "done" && !running.has(t.studentId));
    return { plans, offerings, subjects, candidates, students: students.filter((s) => s !== undefined) };
  });
}

/** Runs one plan action and keeps its error next to the plan that triggered it. */
export function usePlanAction() {
  const repos = useRepos();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState<{ id: string; code: string }>();

  async function run(id: string, action: (plans: Repositories["plans"]) => Promise<Result<unknown, PlanActionError>>) {
    setBusyId(id);
    setError(undefined);
    const result = await action(repos.plans);
    setBusyId(undefined);
    if (!result.ok) setError({ id, code: result.error });
    return result.ok;
  }

  return { run, busyId, error };
}

export type PlanAction = ReturnType<typeof usePlanAction>;
