import { useState } from "react";
import { useRepos } from "../../data/provider";

/** Runs one save and keeps its error for the screen to show. */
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
