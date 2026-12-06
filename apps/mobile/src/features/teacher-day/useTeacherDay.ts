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
    const students = await Promise.all([...new Set(lessons.map((l) => l.studentId))].map((id) => repos.students.get(id)));
    return { lessons, offerings, subjects, areas, students: students.filter((s) => s !== undefined) };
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
