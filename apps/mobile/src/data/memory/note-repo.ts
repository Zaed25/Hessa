import { canWriteNote, err, ok } from "@hessa/domain";
import type { NoteRepository } from "../repositories";
import type { MemoryStore } from "./store";

export function noteRepo(store: MemoryStore): NoteRepository {
  return {
    forStudent: async (studentId) => store.state.notes.filter((n) => n.studentId === studentId).sort((a, b) => b.at - a.at),
    forLesson: async (lessonId) => store.state.notes.find((n) => n.lessonId === lessonId),
    save: async (input) => {
      const lesson = store.state.lessons.find((l) => l.id === input.lessonId);
      if (!lesson) return err("not_found");
      if (!canWriteNote(lesson.status)) return err("not_done");
      const existing = store.state.notes.find((n) => n.lessonId === input.lessonId);
      const note = {
        id: existing?.id ?? store.newId("n"), lessonId: lesson.id, teacherId: lesson.teacherId, studentId: lesson.studentId,
        covered: input.covered.trim(), homework: input.homework.trim(), ...(input.rating ? { rating: input.rating } : {}), at: store.state.now,
      };
      store.update((s) => ({ ...s, notes: existing ? s.notes.map((n) => (n.id === note.id ? note : n)) : [...s.notes, note] }));
      return ok(note);
    },
  };
}
