import { ageBandOf, applyReview, canReview, checkReview, lessonsHappened, toLocal } from "@hessa/domain";
import type { PendingReview, PublicReview, ReviewRepository } from "../repositories";
import type { Review } from "../types";
import type { MemoryStore, State } from "./store";

/**
 * Ratings (round 5c). Always as the signed-in account, never an id from the screen. A guardian
 * rates for all their children; an adult student, or a minor with no linked guardian, rates
 * for themself. A minor with a linked guardian does not: the guardian does (CLAUDE.md, §20).
 */
function rater(s: State): { id: string; students: string[] } | undefined {
  const me = s.session;
  if (me?.role === "guardian") return { id: me.userId, students: s.students.filter((x) => x.guardianId === me.userId).map((x) => x.id) };
  if (me?.role !== "student") return undefined;
  const st = s.students.find((x) => x.id === me.userId);
  if (!st) return undefined;
  const band = ageBandOf({ birthDate: st.birthDate ?? "", today: toLocal(s.now).date });
  const minor = !band.ok || band.value !== "adult";
  return minor && st.guardianId ? undefined : { id: st.id, students: [st.id] };
}

const done = (s: State, students: string[], teacherId: string) =>
  lessonsHappened(s.lessons.filter((l) => l.teacherId === teacherId && students.includes(l.studentId)));

/** What a reader sees: stars, comment and when; never who wrote it. */
const publicView = (r: Review): PublicReview => ({ id: r.id, stars: r.stars, comment: r.comment, at: r.at });

export function reviewRepo(store: MemoryStore): ReviewRepository {
  return {
    async forTeacher(teacherId) {
      return store.state.reviews.filter((r) => r.teacherId === teacherId && r.comment !== "").sort((a, b) => b.at - a.at).map(publicView);
    },
    async mine(teacherId) {
      const me = rater(store.state);
      const found = me && store.state.reviews.find((r) => r.teacherId === teacherId && r.by === me.id);
      return found ? publicView(found) : undefined;
    },
    async canReview(teacherId) {
      const me = rater(store.state);
      return !!me && canReview(done(store.state, me.students, teacherId));
    },
    async pending(): Promise<PendingReview[]> {
      const s = store.state;
      const me = rater(s);
      if (!me) return [];
      const teacherIds = [...new Set(s.lessons.filter((l) => me.students.includes(l.studentId)).map((l) => l.teacherId))];
      return teacherIds
        .filter((t) => canReview(done(s, me.students, t)) && !s.reviews.some((r) => r.teacherId === t && r.by === me.id))
        .map((t) => ({ teacherId: t, teacherName: s.teachers.find((x) => x.id === t)?.name ?? "" }));
    },
    async save(input) {
      const s = store.state;
      const me = rater(s);
      if (!me) return { ok: false, error: s.session?.role === "student" ? "guardian_rates" : "too_early" };
      if (!canReview(done(s, me.students, input.teacherId))) return { ok: false, error: "too_early" };
      const checked = checkReview(input);
      if (!checked.ok) return checked;
      const before = s.reviews.find((r) => r.teacherId === input.teacherId && r.by === me.id);
      const review: Review = { id: before?.id ?? `rv-${s.reviews.length + 1}`, teacherId: input.teacherId, by: me.id, ...checked.value, at: s.now };
      store.update((st) => ({
        ...st,
        reviews: before ? st.reviews.map((r) => (r.id === before.id ? review : r)) : [...st.reviews, review],
        teachers: st.teachers.map((t) => {
          if (t.id !== input.teacherId) return t;
          const totals = applyReview({ sum: t.ratingSum, count: t.ratingCount }, review.stars, before?.stars);
          return { ...t, ratingSum: totals.sum, ratingCount: totals.count };
        }),
      }));
      return { ok: true, value: publicView(review) };
    },
  };
}
