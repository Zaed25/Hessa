import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

async function newTeacher() {
  const { repos } = createMemoryRepositories();
  const made = await repos.auth.signUp({ adult: true, phone: "0955 000 111", role: "teacher", name: "هبة", gender: "female" });
  if (!made.ok) throw new Error(made.error);
  return { repos, id: made.value.userId };
}

describe("teacher setup (T1)", () => {
  it("walks a new teacher from hidden to findable", async () => {
    const { repos, id } = await newTeacher();
    expect(await repos.teachers.setupMissing(id)).toEqual(["offering", "hours"]);
    const added = await repos.teachers.addOffering({ teacherId: id, subjectId: "physics", gradeIds: ["g9"], modes: ["student_home"], price: 500, durationMin: 60 });
    expect(added.ok && added.value.trialPrice).toBe(250);
    expect(await repos.teachers.setupMissing(id)).toEqual(["places", "hours"]);
    expect(await repos.teachers.setPlaces({ teacherId: id, serviceAreaIds: [] })).toEqual({ ok: false, error: "service_areas_required" });
    expect((await repos.teachers.setPlaces({ teacherId: id, serviceAreaIds: ["mezzeh"] })).ok).toBe(true);
    const windows = [{ weekday: 6 as const, startMin: 960, endMin: 1200 }];
    expect((await repos.teachers.setSchedule({ teacherId: id, schedule: { windows, exceptions: [], gapMin: 15 } })).ok).toBe(true);
    expect(await repos.teachers.setupMissing(id)).toEqual([]);
    const slots = await repos.availability.freeSlots({ teacherId: id, durationMin: 60 });
    expect(slots.length).toBeGreaterThan(0);
  });

  it("refuses bad hours and keeps the old ones", async () => {
    const { repos, id } = await newTeacher();
    const bad = { windows: [{ weekday: 1 as const, startMin: 1200, endMin: 960 }], exceptions: [], gapMin: 15 };
    expect(await repos.teachers.setSchedule({ teacherId: id, schedule: bad })).toEqual({ ok: false, error: "window_invalid" });
    expect((await repos.teachers.get(id))?.schedule.windows).toEqual([]);
  });

  it("saves the bio trimmed and the cancellation policy", async () => {
    const { repos, id } = await newTeacher();
    const saved = await repos.teachers.setProfile({ teacherId: id, bio: "  فيزيا للتاسع  ", policy: "none" });
    expect(saved.ok && [saved.value.bio, saved.value.policy]).toEqual(["فيزيا للتاسع", "none"]);
  });

  it("lets a teacher edit only their own setup", async () => {
    const { repos, id } = await newTeacher();
    const draft = { subjectId: "math", gradeIds: ["g9"], modes: ["online" as const], price: 400, durationMin: 60 };
    expect(await repos.teachers.addOffering({ ...draft, teacherId: "t-samer" })).toEqual({ ok: false, error: "not_found" });
    expect(await repos.teachers.setProfile({ teacherId: "t-samer", bio: "x", policy: "none" })).toEqual({ ok: false, error: "not_found" });
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect(await repos.teachers.setPlaces({ teacherId: id, homeAreaId: "mezzeh", serviceAreaIds: [] })).toEqual({ ok: false, error: "not_found" });
  });

  it("asks for the home area when lessons are at the teacher's place", async () => {
    const { repos, id } = await newTeacher();
    await repos.teachers.addOffering({ teacherId: id, subjectId: "math", gradeIds: ["g9"], modes: ["teacher_home"], price: 400, durationMin: 60 });
    expect(await repos.teachers.setPlaces({ teacherId: id, serviceAreaIds: [] })).toEqual({ ok: false, error: "home_area_required" });
    const saved = await repos.teachers.setPlaces({ teacherId: id, homeAreaId: "rukn", serviceAreaIds: [] });
    expect(saved.ok && saved.value.homeAreaId).toBe("rukn");
  });
});
