import { phonesShared, type Result } from "@hessa/domain";
import { useState } from "react";
import { useQuery, useRepos } from "../../data/provider";
import type { Repositories } from "../../data/repositories";

export function useLedgerPair(teacherId: string, studentId: string) {
  return useQuery(`ledger:${teacherId}:${studentId}`, async (repos) => {
    const [{ entries, summary }, teacher, student, lessons, trials, plans] = await Promise.all([
      repos.ledger.forPair({ teacherId, studentId }),
      repos.teachers.get(teacherId),
      repos.students.get(studentId),
      repos.lessons.byStudent(studentId),
      repos.trials.forTeacher(teacherId),
      repos.plans.forTeacher(teacherId),
    ]);
    const shared = phonesShared({
      trialStatuses: trials.filter((t) => t.studentId === studentId).map((t) => t.status),
      planStatuses: plans.filter((p) => p.studentId === studentId).map((p) => p.status),
    });
    return { entries, summary, teacher, student, lessons, shared };
  });
}

/** Runs one ledger action; the error stays next to the line that triggered it. */
export function useLedgerAction() {
  const repos = useRepos();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState<{ id: string; code: string }>();
  async function run(id: string, action: (ledger: Repositories["ledger"]) => Promise<Result<unknown, string>>) {
    setBusyId(id);
    setError(undefined);
    const result = await action(repos.ledger);
    setBusyId(undefined);
    if (!result.ok) setError({ id, code: result.error });
    return result.ok;
  }
  return { run, busyId, error };
}

export type LedgerAction = ReturnType<typeof useLedgerAction>;
