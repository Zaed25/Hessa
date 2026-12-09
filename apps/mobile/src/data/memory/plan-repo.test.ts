import { toLocal } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

// Demo clock starts Saturday 5 Dec 2026, 10:00. Plan p-majd: Sunday and Tuesday 18:00 with Samer.
const HOUR = 60;
const DAY = 24 * HOUR;
const RANA = { role: "guardian" as const, id: "g-rana" };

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

describe("price change applies at once and the family is told (PRD §19.3)", () => {
  it("reprices only booked lessons on or after the date, and leaves a notice", async () => {
    const { repos, store } = setup();
    const draft = { id: "p-lian", price: 700, effectiveFrom: "2026-12-12" };
    const preview = await repos.plans.previewPrice(draft);
    expect(preview.count).toBeGreaterThan(0);
    expect((await repos.plans.changePrice(draft)).ok).toBe(true);
    const lessons = lessonsOf(store, "p-lian");
    expect(lessons.filter((l) => dateOf(l.start) < "2026-12-12").every((l) => l.price === 600)).toBe(true);
    expect(lessons.filter((l) => dateOf(l.start) >= "2026-12-12" && l.status === "scheduled").every((l) => l.price === 700)).toBe(true);
    expect((await repos.plans.get("p-lian"))?.notice).toMatchObject({ price: 700, effectiveFrom: "2026-12-12", count: preview.count });
  });

  it("lets the teacher change again without waiting for anyone", async () => {
    const { repos } = setup();
    expect((await repos.plans.changePrice({ id: "p-lian", price: 700, effectiveFrom: "2026-12-20" })).ok).toBe(true);
    expect((await repos.plans.changePrice({ id: "p-lian", price: 650, effectiveFrom: "2026-12-20" })).ok).toBe(true);
    expect((await repos.plans.get("p-lian"))?.notice?.price).toBe(650);
  });

  it("drops the notice once its date has come", async () => {
    const { repos } = setup();
    await repos.plans.changePrice({ id: "p-lian", price: 700, effectiveFrom: "2026-12-06" });
    repos.demo.advance(DAY);
    expect((await repos.plans.forTeacher("t-samer")).find((p) => p.id === "p-lian")?.notice).toBeUndefined();
  });
});

describe("offers and ending", () => {
  it("accepting Basel's offer generates Karim's lessons for 28 days", async () => {
    const { repos, store } = setup();
    expect((await repos.plans.accept({ id: "p-karim-english", actor: RANA })).ok).toBe(true);
    const lessons = lessonsOf(store, "p-karim-english");
    expect(lessons.length).toBe(8);
    expect(dateOf(lessons[0]!.start)).toBe("2026-12-07");
  });

  it("an offer has no clock: it can still be accepted days later (PRD §19.3)", async () => {
    const { repos } = setup();
    repos.demo.advance(72 * HOUR);
    expect((await repos.plans.get("p-karim-english"))?.status).toBe("offered");
    expect((await repos.plans.accept({ id: "p-karim-english", actor: RANA })).ok).toBe(true);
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
