import { toLocal } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

// Demo clock starts Saturday 5 Dec 2026, 10:00. Plan p-majd: Sunday and Tuesday 18:00 with Samer.
const HOUR = 60;
const DAY = 24 * HOUR;

function setup() {
  return createMemoryRepositories();
}

const lessonsOf = (store: ReturnType<typeof setup>["store"], planId: string) => store.state.lessons.filter((l) => l.planId === planId);
const dateOf = (start: number) => toLocal(start).date;

describe("plan pause (reviewer PR 4, blocking 1)", () => {
  it("stays paused across clock moves, cancels lessons in the pause only, and resumes after it", async () => {
    const { repos, store } = setup();
    const paused = await repos.plans.pause({ id: "p-majd", from: "2026-12-06", to: "2026-12-12" });
    expect(paused.ok).toBe(true);
    const inPause = lessonsOf(store, "p-majd").filter((l) => dateOf(l.start) >= "2026-12-06" && dateOf(l.start) <= "2026-12-12");
    expect(inPause.length).toBe(2);
    expect(inPause.every((l) => l.status === "cancelled")).toBe(true);
    expect(store.state.lessons.filter((l) => l.planId === "p-majd" && dateOf(l.start) === "2026-12-13")[0]?.status).toBe("scheduled");

    repos.demo.advance(DAY);
    expect((await repos.plans.get("p-majd"))?.status).toBe("paused");
    expect((await repos.plans.pause({ id: "p-majd", from: "2026-12-08", to: "2026-12-09" })).ok).toBe(false);

    repos.demo.advance(7 * DAY);
    const resumed = await repos.plans.get("p-majd");
    expect(resumed?.status).toBe("active");
    expect(resumed?.pause).toBeUndefined();
  });
});

describe("price change expiry (reviewer PR 4, blocking 2)", () => {
  it("drops an unanswered proposal after 72 hours so the teacher can propose again", async () => {
    const { repos } = setup();
    expect((await repos.plans.proposePrice({ id: "p-lian", price: 70_000, effectiveFrom: "2026-12-20" })).ok).toBe(true);
    expect(await repos.plans.proposePrice({ id: "p-lian", price: 65_000, effectiveFrom: "2026-12-20" })).toEqual({ ok: false, error: "change_pending" });
    repos.demo.advance(72 * HOUR);
    expect((await repos.plans.get("p-lian"))?.change).toBeUndefined();
    expect((await repos.plans.proposePrice({ id: "p-lian", price: 65_000, effectiveFrom: "2026-12-20" })).ok).toBe(true);
  });

  it("drops a proposal whose start date has arrived instead of leaving it stuck", async () => {
    const { repos } = setup();
    await repos.plans.proposePrice({ id: "p-lian", price: 70_000, effectiveFrom: "2026-12-06" });
    repos.demo.advance(DAY);
    expect((await repos.plans.get("p-lian"))?.change).toBeUndefined();
    expect(await repos.plans.answerPrice({ id: "p-lian", accept: true })).toEqual({ ok: false, error: "no_change" });
  });

  it("reprices only booked lessons on or after the date", async () => {
    const { repos, store } = setup();
    await repos.plans.proposePrice({ id: "p-lian", price: 70_000, effectiveFrom: "2026-12-12" });
    expect((await repos.plans.previewPrice("p-lian")).count).toBeGreaterThan(0);
    expect((await repos.plans.answerPrice({ id: "p-lian", accept: true })).ok).toBe(true);
    const lessons = lessonsOf(store, "p-lian");
    expect(lessons.filter((l) => dateOf(l.start) < "2026-12-12").every((l) => l.price === 60_000)).toBe(true);
    expect(lessons.filter((l) => dateOf(l.start) >= "2026-12-12" && l.status === "scheduled").every((l) => l.price === 70_000)).toBe(true);
  });
});

describe("offers and ending", () => {
  it("accepting Basel's offer generates Karim's lessons for 28 days", async () => {
    const { repos, store } = setup();
    expect((await repos.plans.accept("p-karim-english")).ok).toBe(true);
    const lessons = lessonsOf(store, "p-karim-english");
    expect(lessons.length).toBe(8);
    expect(dateOf(lessons[0]!.start)).toBe("2026-12-07");
  });

  it("an expired offer can be neither accepted nor declined", async () => {
    const { repos } = setup();
    repos.demo.advance(72 * HOUR);
    expect((await repos.plans.get("p-karim-english"))?.status).toBe("expired");
    expect((await repos.plans.decline("p-karim-english")).ok).toBe(false);
    expect((await repos.plans.accept("p-karim-english")).ok).toBe(false);
  });

  it("ending cancels only future booked lessons and keeps the past", async () => {
    const { repos, store } = setup();
    const before = lessonsOf(store, "p-lian").filter((l) => l.status === "done").length;
    expect((await repos.plans.end("p-lian")).ok).toBe(true);
    const after = lessonsOf(store, "p-lian");
    expect(after.filter((l) => l.status === "done").length).toBe(before);
    expect(after.filter((l) => l.start > store.state.now && l.status === "scheduled")).toHaveLength(0);
  });
});
