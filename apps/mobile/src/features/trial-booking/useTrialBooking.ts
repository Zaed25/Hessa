import { canRequestTrial, type Instant } from "@hessa/domain";
import { useState } from "react";
import { useQuery, useRepos } from "../../data/provider";
import type { Mode, Offering } from "../../data/types";

export function useBookingData(input: { teacherId: string; guardianId: string; childId?: string }) {
  return useQuery(`booking:${input.teacherId}:${input.guardianId}:${input.childId}`, async (repos) => {
    const [teacher, offerings, children] = await Promise.all([
      repos.teachers.get(input.teacherId),
      repos.teachers.offerings(input.teacherId),
      repos.students.byGuardian(input.guardianId),
    ]);
    // Only children this teacher actually teaches can be picked.
    const eligible = children.filter((c) => offerings.some((o) => o.gradeIds.includes(c.gradeId)));
    const child = eligible.find((c) => c.id === input.childId) ?? eligible[0];
    const offering = offerings.find((o) => child && o.gradeIds.includes(child.gradeId));
    const slots = offering
      ? await repos.availability.freeSlots({ teacherId: input.teacherId, durationMin: offering.trialDurationMin, studentId: child?.id })
      : [];
    // Tell the family up front, before they pick a time, if this trial is not possible.
    const studentRequests = child ? await repos.trials.forStudents([child.id]) : [];
    const allowed = offering ? canRequestTrial({ studentRequests, teacherId: input.teacherId, subjectId: offering.subjectId }) : undefined;
    const blockedBy = allowed && !allowed.ok ? allowed.error : undefined;
    return { teacher, offering, children: eligible, child, slots, blockedBy };
  });
}

export function useSendTrial() {
  const repos = useRepos();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  async function send(input: { studentId: string; offering: Offering; mode: Mode; start: Instant; message: string }) {
    setSending(true);
    setError(undefined);
    const result = await repos.trials.send({
      studentId: input.studentId,
      offeringId: input.offering.id,
      mode: input.mode,
      start: input.start,
      message: input.message.trim() || undefined,
    });
    setSending(false);
    if (!result.ok) setError(result.error);
    return result.ok;
  }

  return { send, sending, error };
}
