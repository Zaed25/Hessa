import { useState } from "react";
import { useDemo, useQuery, useRepos } from "../../data/provider";

/** Everything the setup steps read, reloaded after each save. */
export function useSetupData() {
  const { session } = useDemo();
  return useQuery(`setup:${session.userId}`, async (r) => {
    const [teacher, offerings, missing, subjects, grades, areas] = await Promise.all([
      r.teachers.get(session.userId), r.teachers.offerings(session.userId), r.teachers.setupMissing(session.userId),
      r.catalog.subjects(), r.catalog.grades(), r.catalog.areas(),
    ]);
    return { teacherId: session.userId, teacher, offerings, missing, subjects, grades, areas };
  });
}

export type SetupData = NonNullable<ReturnType<typeof useSetupData>["data"]>;

/** Runs one save and keeps its error for the step to show. */
export function useSave() {
  const repos = useRepos();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  async function save(work: (r: typeof repos) => Promise<{ ok: true } | { ok: false; error: string }>): Promise<boolean> {
    setBusy(true);
    setError(undefined);
    const result = await work(repos);
    setBusy(false);
    if (!result.ok) setError(result.error);
    return result.ok;
  }
  return { save, error, busy };
}
