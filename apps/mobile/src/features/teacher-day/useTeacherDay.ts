import { toLocal, type LessonStatus } from "@hessa/domain";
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

/** Lessons whose time has passed but nobody recorded: no charge until they do (PRD 16.5). */
export const isAwaitingRecord = (lesson: { status: LessonStatus; end: number }, now: number) =>
  lesson.status === "scheduled" && lesson.end <= now;

export const onDate = (date: string) => (lesson: { start: number }) => toLocal(lesson.start).date === date;

export function useRecordLesson() {
  const repos = useRepos();
  const [notice, setNotice] = useState<{ lessonId: string; amount?: number; error?: string }>();

  async function record(lessonId: string, status: LessonStatus) {
    const result = await repos.lessons.record({ lessonId, status });
    setNotice(result.ok ? { lessonId, amount: result.value.amount } : { lessonId, error: result.error });
  }

  return { record, notice };
}
