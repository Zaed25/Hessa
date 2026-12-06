import { describe, expect, it } from "vitest";
import { at, lesson } from "../test/clock";
import { trial } from "../test/trial-fixture";
import { currentDeadline } from "./deadline";
import { applyTimeTaken } from "./time-taken";

describe("time taken after acceptance (acceptance 4)", () => {
  const taken = lesson("2026-12-12", "16:00", 60);

  it("closes clashing pending requests, including inside the gap", () => {
    const [clash, inGap, clear] = applyTimeTaken({
      requests: [
        trial({ id: "a", proposedStart: at("2026-12-12", "16:30") }),
        trial({ id: "b", proposedStart: at("2026-12-12", "17:00") }),
        trial({ id: "c", proposedStart: at("2026-12-12", "17:15") }),
      ],
      taken,
      gapMin: 15,
      teacherId: "t1",
    });
    expect([clash!.status, inGap!.status, clear!.status]).toEqual(["time_taken", "time_taken", "pending"]);
  });

  it("removes only clashing options from a countered request", () => {
    const free = at("2026-12-13", "16:00");
    const [result] = applyTimeTaken({
      requests: [trial({ status: "countered", counterOptions: [at("2026-12-12", "16:00"), free] })],
      taken,
      gapMin: 15,
      teacherId: "t1",
    });
    expect(result).toMatchObject({ status: "countered", counterOptions: [free] });
  });

  it("closes a countered request when no option is left", () => {
    const [result] = applyTimeTaken({
      requests: [trial({ status: "countered", counterOptions: [at("2026-12-12", "16:30")] })],
      taken,
      gapMin: 15,
      teacherId: "t1",
    });
    expect(result!.status).toBe("time_taken");
  });

  it("keeps a countered request open on its remaining option and moves its deadline", () => {
    const free = at("2026-12-13", "16:00");
    const [result] = applyTimeTaken({
      requests: [trial({ status: "countered", counteredAt: at("2026-12-12", "10:00"), counterOptions: [at("2026-12-12", "16:30"), free] })],
      taken,
      gapMin: 15,
      teacherId: "t1",
    });
    // Earliest option is now tomorrow, so the family has the full 12 hours.
    expect(currentDeadline(result!)).toBe(at("2026-12-12", "22:00"));
  });

  it("ignores requests to other teachers", () => {
    const [result] = applyTimeTaken({
      requests: [trial({ teacherId: "t2", proposedStart: at("2026-12-12", "16:00") })],
      taken,
      gapMin: 15,
      teacherId: "t1",
    });
    expect(result!.status).toBe("pending");
  });

  it("leaves closed requests alone", () => {
    const [result] = applyTimeTaken({ requests: [trial({ status: "declined" })], taken, gapMin: 15, teacherId: "t1" });
    expect(result!.status).toBe("declined");
  });
});
