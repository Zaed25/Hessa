import { useState } from "react";
import { useQuery, useRepos } from "../../data/provider";
import type { Repositories, TrialActionError } from "../../data/repositories";
import type { Result } from "@hessa/domain";

export function useMyRequests(guardianId: string) {
  return useQuery(`my-requests:${guardianId}`, async (repos) => {
    const [children, teachers, subjects] = await Promise.all([
      repos.students.byGuardian(guardianId),
      repos.teachers.list(),
      repos.catalog.subjects(),
    ]);
    const requests = await repos.trials.forStudents(children.map((c) => c.id));
    return { requests, children, teachers, subjects };
  });
}

/** Runs one request action and keeps its error for the card that triggered it. */
export function useRequestAction() {
  const repos = useRepos();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState<{ id: string; code: string }>();

  async function run(id: string, action: (trials: Repositories["trials"]) => Promise<Result<unknown, TrialActionError>>) {
    setBusyId(id);
    setError(undefined);
    const result = await action(repos.trials);
    setBusyId(undefined);
    if (!result.ok) setError({ id, code: result.error });
  }

  return { run, busyId, error };
}
