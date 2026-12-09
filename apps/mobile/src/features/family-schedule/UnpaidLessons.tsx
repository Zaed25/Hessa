import { lessonPayment, toLocal } from "@hessa/domain";
import { router } from "expo-router";
import { Button } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatDate, formatMoney } from "../../lib/format";
import { Section } from "../shared/Section";

const SHOWN = 3;

/** Lessons that happened and still have an amount to pay, newest first (PRD §20: pay after each lesson). */
function useUnpaidLessons(userId: string) {
  return useQuery(`unpaid:${userId}`, async (repos) => {
    const [children, teachers] = await Promise.all([repos.students.mine(), repos.teachers.list()]);
    const lessons = (await Promise.all(children.map((c) => repos.lessons.byStudent(c.id)))).flat().filter((l) => l.status !== "scheduled");
    const pairs = [...new Set(lessons.map((l) => `${l.teacherId}|${l.studentId}`))];
    const ledgers = new Map(await Promise.all(pairs.map(async (key) => {
      const [teacherId = "", studentId = ""] = key.split("|");
      return [key, (await repos.ledger.forPair({ teacherId, studentId })).entries] as const;
    })));
    return lessons
      .map((l) => ({ lesson: l, due: lessonPayment({ entries: ledgers.get(`${l.teacherId}|${l.studentId}`) ?? [], lessonId: l.id }) }))
      .filter((x) => x.due > 0)
      .sort((a, b) => b.lesson.start - a.lesson.start)
      .slice(0, SHOWN)
      .map((x) => ({ ...x, teacher: teachers.find((t) => t.id === x.lesson.teacherId)?.name ?? "" }));
  });
}

export function UnpaidLessons({ userId }: { userId: string }) {
  const { data } = useUnpaidLessons(userId);
  if (!data || data.length === 0) return null;
  return (
    <Section title={ar.schedule.toPay}>
      {data.map(({ lesson, due, teacher }) => (
        <Button key={lesson.id} kind="secondary"
          label={fill(ar.schedule.toPayRow, { date: formatDate(toLocal(lesson.start).date), teacher, amount: formatMoney(due) })}
          onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } })} />
      ))}
    </Section>
  );
}
