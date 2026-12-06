import type { TrialRequest } from "../trial/types";
import { at } from "./clock";

export function trial(overrides: Partial<TrialRequest> = {}): TrialRequest {
  return {
    id: "r1",
    studentId: "s1",
    teacherId: "t1",
    subjectId: "math",
    offeringId: "o1",
    durationMin: 60,
    sentAt: at("2026-12-12", "10:00"),
    proposedStart: at("2026-12-12", "16:00"),
    status: "pending",
    counterOptions: [],
    ...overrides,
  };
}
