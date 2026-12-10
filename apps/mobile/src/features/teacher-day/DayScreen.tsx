import { addDays, lessonsNeedingNote, toLocal } from "@hessa/domain";
import { useCallback, useState } from "react";
import { ScrollView } from "react-native";
import { Chip, EmptyState, space, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { Lesson } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDate, formatDayLabel, formatNumber } from "../../lib/format";
import { DayAssistant } from "../assistant/DayAssistant";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { DayLessonCard } from "./DayLessonCard";
import { SetupBanner } from "./SetupBanner";
import { isAwaitingRecord, onDate, useRecordLesson, useTeacherDay } from "./useTeacherDay";

const DAYS_SHOWN = 7;

export function DayScreen() {
  const { session, now } = useDemo();
  const data = useTeacherDay(session.userId);
  const recorder = useRecordLesson();
  const today = toLocal(now).date;
  const [date, setDate] = useState(today);
  const showToday = useCallback(() => setDate(today), [today]);
  const footer = data.data ? (
    <DayAssistant teacherId={session.userId} now={now} lessons={data.data.lessons} students={data.data.students} onShowDay={showToday} />
  ) : undefined;

  return (
    <Screen footer={footer}>
      <SetupBanner teacherId={session.userId} />
      <Text variant="heading">{formatDate(date)}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i)).map((d) => (
          <Chip key={d} label={formatDayLabel(Date.parse(`${d}T12:00:00Z`), now)} selected={d === date} onPress={() => setDate(d)} />
        ))}
      </ScrollView>
      <QueryGate query={data}>
        {({ lessons, offerings, subjects, areas, students, notedLessonIds }) => {
          const card = (lesson: Lesson, showDay = false) => {
            const student = students.find((s) => s.id === lesson.studentId);
            const offering = offerings.find((o) => o.id === lesson.offeringId);
            const place = `${ar.modes[lesson.mode]}${lesson.mode === "student_home" ? ` · ${nameOf(areas, student?.areaId ?? "")}` : ""}`;
            return (
              <DayLessonCard key={lesson.id} lesson={lesson} now={now} showDay={showDay} recorder={recorder} place={place}
                studentName={student?.name ?? ""} subjectName={nameOf(subjects, offering?.subjectId ?? "")} />
            );
          };
          // A just-recorded lesson stays on screen so the teacher sees what it added to the ledger.
          const justRecorded = recorder.notice?.lessonId;
          const awaiting = lessons.filter((l) => (isAwaitingRecord(l, now) || l.id === justRecorded) && !onDate(date)(l));
          const ofDay = lessons.filter(onDate(date));
          const needNote = lessonsNeedingNote({ lessons, notedLessonIds, now }).filter((l) => !onDate(date)(l) && !awaiting.includes(l));
          return (
            <>
              {awaiting.length > 0 ? (
                <Section title={awaiting.length === 1 ? ar.day.awaitingSingle : fill(ar.day.awaiting, { count: formatNumber(awaiting.length) })}>
                  {awaiting.map((l) => card(l, true))}
                </Section>
              ) : null}
              {ofDay.length === 0 ? <EmptyState title={ar.day.empty} /> : ofDay.map((l) => card(l))}
              {needNote.length > 0 ? <Section title={ar.day.needNote}>{needNote.map((l) => card(l, true))}</Section> : null}
            </>
          );
        }}
      </QueryGate>
    </Screen>
  );
}
