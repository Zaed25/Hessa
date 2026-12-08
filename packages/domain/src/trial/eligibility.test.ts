import { describe, expect, it } from "vitest";
import { trial } from "../test/trial-fixture";
import { canRequestTrial } from "./eligibility";

const ask = (studentRequests: ReturnType<typeof trial>[]) => canRequestTrial({ studentRequests });

describe("asking for a first lesson (PRD §19.3)", () => {
  it("lets a family try the same teacher again", () => {
    expect(ask([trial({ status: "confirmed", lessonStatus: "done" })]).ok).toBe(true);
  });

  it("caps open requests at 5 per child (acceptance 7)", () => {
    const open = [1, 2, 3, 4, 5].map((n) => trial({ id: `r${n}`, teacherId: `t${n + 1}` }));
    expect(ask(open)).toEqual({ ok: false, error: "too_many_open_requests" });
    expect(ask(open.slice(1)).ok).toBe(true);
  });

  it("counts a request waiting for the guardian as open (PRD §20)", () => {
    const open = [1, 2, 3, 4, 5].map((n) => trial({ id: `r${n}`, teacherId: `t${n + 1}`, status: n === 1 ? "awaiting_guardian" : "pending" }));
    expect(ask(open)).toEqual({ ok: false, error: "too_many_open_requests" });
  });
});
