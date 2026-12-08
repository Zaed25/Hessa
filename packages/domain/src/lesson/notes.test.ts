import { describe, expect, it } from "vitest";
import { canWriteNote, lessonsNeedingNote } from "./notes";

describe("notes (stakeholder acceptance 12)", () => {
  it("only after a lesson that happened", () => {
    expect(canWriteNote("done")).toBe(true);
    for (const s of ["scheduled", "student_absent", "teacher_cancelled", "cancelled", "cancelled_late"] as const) expect(canWriteNote(s)).toBe(false);
  });

  it("nudges for done lessons of the last 7 days without a note", () => {
    const DAY = 86_400_000;
    const NOW = 100 * DAY;
    const lessons = [
      { id: "recent", status: "done" as const, end: NOW - DAY },
      { id: "noted", status: "done" as const, end: NOW - DAY },
      { id: "old", status: "done" as const, end: NOW - 8 * DAY },
      { id: "absent", status: "student_absent" as const, end: NOW - DAY },
      { id: "edge", status: "done" as const, end: NOW - 7 * DAY },
    ];
    expect(lessonsNeedingNote({ lessons, notedLessonIds: new Set(["noted"]), now: NOW }).map((l) => l.id)).toEqual(["recent", "edge"]);
  });
});
