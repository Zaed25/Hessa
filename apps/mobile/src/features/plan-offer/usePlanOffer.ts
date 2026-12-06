import { useState } from "react";
import { useQuery, useRepos } from "../../data/provider";
import type { PlanDraft } from "../../data/repositories";

export function useOfferContext(input: { teacherId: string; studentId: string; offeringId: string }) {
  return useQuery(`offer:${input.teacherId}:${input.studentId}:${input.offeringId}`, async (repos) => {
    const [teacher, student, offerings] = await Promise.all([
      repos.teachers.get(input.teacherId),
      repos.students.get(input.studentId),
      repos.teachers.offerings(input.teacherId),
    ]);
    return { teacher, student, offering: offerings.find((o) => o.id === input.offeringId) };
  });
}

/** Re-checks the first four weeks whenever the draft changes. */
export function useOfferPreview(draft: PlanDraft | undefined) {
  return useQuery(`offer-preview:${JSON.stringify(draft)}`, (repos) =>
    draft && draft.slots.length > 0 ? repos.plans.preview(draft) : Promise.resolve({ ok: [], conflicts: [] }),
  );
}

export function useSendOffer() {
  const repos = useRepos();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  async function send(draft: PlanDraft) {
    setSending(true);
    setError(undefined);
    const result = await repos.plans.offer(draft);
    setSending(false);
    if (!result.ok) setError(result.error);
    return result.ok;
  }
  return { send, sending, error };
}
