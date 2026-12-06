import { canRequestTrial, matchingModes, type Instant } from "@hessa/domain";
import { useState } from "react";
import { useQuery, useRepos } from "../../data/provider";
import type { Repositories } from "../../data/repositories";
import type { Mode, Offering, Student, Teacher } from "../../data/types";

interface BookingInput {
  teacherId: string;
  guardianId: string;
  childId?: string;
}

/** Same rule as search: a child is bookable only where grade and place both work. */
function firstMatch(teacher: Teacher, offerings: Offering[], child: Student): { offering: Offering; modes: Mode[] } | undefined {
  return offerings
    .map((offering) => ({ offering, modes: matchingModes({ offering, teacher, need: { ...child, subjectId: offering.subjectId } }) }))
    .find((o) => o.modes.length > 0);
}

async function loadBooking(repos: Repositories, input: BookingInput) {
  const [teacher, offerings, children] = await Promise.all([
    repos.teachers.get(input.teacherId),
    repos.teachers.offerings(input.teacherId),
    repos.students.byGuardian(input.guardianId),
  ]);
  if (!teacher) return undefined;
  const eligible = children.filter((c) => firstMatch(teacher, offerings, c));
  const child = eligible.find((c) => c.id === input.childId) ?? eligible[0];
  const match = child && firstMatch(teacher, offerings, child);
  if (!child || !match) return undefined;
  const [slots, studentRequests] = await Promise.all([
    repos.availability.freeSlots({ teacherId: teacher.id, durationMin: match.offering.trialDurationMin, studentId: child.id }),
    repos.trials.forStudents([child.id]),
  ]);
  // Tell the family up front, before they pick a time, if this trial is not possible.
  const allowed = canRequestTrial({ studentRequests, teacherId: teacher.id, subjectId: match.offering.subjectId });
  return { teacher, ...match, children: eligible, child, slots, blockedBy: allowed.ok ? undefined : allowed.error };
}

export function useBookingData(input: BookingInput) {
  return useQuery(`booking:${input.teacherId}:${input.guardianId}:${input.childId}`, (repos) => loadBooking(repos, input));
}

export function useSendTrial() {
  const repos = useRepos();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  async function send(input: { guardianId: string; studentId: string; offering: Offering; mode: Mode; start: Instant; message: string }) {
    setSending(true);
    setError(undefined);
    const result = await repos.trials.send({
      guardianId: input.guardianId,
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
