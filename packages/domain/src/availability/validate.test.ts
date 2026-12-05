import { describe, expect, it } from "vitest";
import { validateSchedule } from "./validate";

const base = { windows: [{ weekday: 6 as const, startMin: 960, endMin: 1260 }], exceptions: [], gapMin: 15 };

describe("validateSchedule", () => {
  it("accepts a normal schedule", () => {
    expect(validateSchedule(base).ok).toBe(true);
  });

  it("rejects a window that ends before it starts or runs past midnight", () => {
    expect(validateSchedule({ ...base, windows: [{ weekday: 6, startMin: 600, endMin: 600 }] })).toEqual({ ok: false, error: "window_invalid" });
    expect(validateSchedule({ ...base, windows: [{ weekday: 6, startMin: 600, endMin: 1500 }] })).toEqual({ ok: false, error: "window_invalid" });
  });

  it("keeps the gap between 0 and 60 minutes", () => {
    expect(validateSchedule({ ...base, gapMin: 0 }).ok).toBe(true);
    expect(validateSchedule({ ...base, gapMin: 61 })).toEqual({ ok: false, error: "gap_out_of_range" });
  });

  it("needs a whole positive daily maximum", () => {
    expect(validateSchedule({ ...base, maxLessonsPerDay: 0 })).toEqual({ ok: false, error: "max_per_day_invalid" });
  });
});
