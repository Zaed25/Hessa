import { describe, expect, it } from "vitest";
import { at, lesson } from "../test/clock";
import { trial } from "../test/trial-fixture";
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
    });
    expect([clash!.status, inGap!.status, clear!.status]).toEqual(["time_taken", "time_taken", "pending"]);
  });

  it("removes only clashing options from a countered request", () => {
    const free = at("2026-12-13", "16:00");
    const [result] = applyTimeTaken({
      requests: [trial({ status: "countered", counterOptions: [at("2026-12-12", "16:00"), free] })],
      taken,
      gapMin: 15,
    });
    expect(result).toMatchObject({ status: "countered", counterOptions: [free] });
  });

  it("closes a countered request when no option is left", () => {
    const [result] = applyTimeTaken({
      requests: [trial({ status: "countered", counterOptions: [at("2026-12-12", "16:30")] })],
      taken,
      gapMin: 15,
    });
    expect(result!.status).toBe("time_taken");
  });

  it("leaves closed requests alone", () => {
    const [result] = applyTimeTaken({ requests: [trial({ status: "declined" })], taken, gapMin: 15 });
    expect(result!.status).toBe("declined");
  });
});
