import { toLocal, type LessonStatus } from "@hessa/domain";

export { isAwaitingRecord } from "@hessa/domain";
import { useState } from "react";
import { useQuery, useRepos } from "../../data/provider";

export function useTeacherDay(teacherId: string) {
  return useQuery(`day:${teacherId}`, async (repos) => {
    const [lessons, offerings, subjects, areas] = await Promise.all([
      repos.lessons.byTeacher(teacherId),
      repos.teachers.offerings(teacherId),
      repos.catalog.subjects(),
      repos.catalog.areas(),
    ]);
    const studentIds = [...new Set(lessons.map((l) => l.studentId))];
    const [students, notes] = await Promise.all([
      Promise.all(studentIds.map((id) => repos.students.get(id))),
      Promise.all(studentIds.map((id) => repos.notes.forStudent(id))),
    ]);
    const notedLessonIds = new Set(notes.flat().map((n) => n.lessonId));
    return { lessons, offerings, subjects, areas, notedLessonIds, students: students.filter((s) => s !== undefined) };
  });
}


export const onDate = (date: string) => (lesson: { start: number }) => toLocal(lesson.start).date === date;

export function useRecordLesson() {
  const repos = useRepos();
  const [notice, setNotice] = useState<{ lessonId: string; amount?: number; error?: string }>();
  const [busyId, setBusyId] = useState<string>();

  async function record(lessonId: string, status: LessonStatus) {
    setBusyId(lessonId);
    const result = await repos.lessons.record({ lessonId, status });
    setBusyId(undefined);
    setNotice(result.ok ? { lessonId, amount: result.value.amount } : { lessonId, error: result.error });
  }

  return { record, notice, busyId };
}
