import { useState } from "react";
import { Banner, Button, Card, colors, Row, Text } from "@hessa/ui";
import { useQuery, useRepos } from "../../data/provider";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDateTime, formatMoney, formatTime } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { NoteCard } from "../notes/NoteCard";
import { PayLesson } from "./PayLesson";

function useLessonDetail(lessonId: string) {
  return useQuery(`lesson:${lessonId}`, async (repos) => {
    const lesson = await repos.lessons.get(lessonId);
    if (!lesson) return undefined;
    const [teacher, student, offerings, subjects, note, cancel, ledger] = await Promise.all([
      repos.teachers.get(lesson.teacherId), repos.students.get(lesson.studentId), repos.teachers.offerings(lesson.teacherId),
      repos.catalog.subjects(), repos.notes.forLesson(lessonId), repos.lessons.previewCancel(lessonId),
      repos.ledger.forPair({ teacherId: lesson.teacherId, studentId: lesson.studentId }),
    ]);
    const subject = nameOf(subjects, offerings.find((o) => o.id === lesson.offeringId)?.subjectId ?? "");
    return { lesson, teacher, student, subject, note, cancel, entries: ledger.entries };
  });
}

/** G9: one lesson; cancelling shows the exact fee first and asks once more (PRD 16.5, stakeholder 7). */
export function LessonDetailScreen({ lessonId }: { lessonId: string }) {
  const data = useLessonDetail(lessonId);
  return (
    <QueryGate query={data}>
      {(d) => !d ? <Banner tone="danger" text={ar.lesson.notFound} /> : (
        <Screen>
          <Text variant="title">{`${d.student?.name ?? ""} · ${d.subject}`}</Text>
          <Card>
            <Text variant="heading">{`${formatDateTime(d.lesson.start)} – ${formatTime(d.lesson.end)}`}</Text>
            <Text>{`${d.teacher?.name ?? ""} · ${ar.modes[d.lesson.mode]}`}</Text>
            <Text color={colors.muted}>{ar.day.status[d.lesson.status]}</Text>
          </Card>
          {d.cancel ? <CancelBox lessonId={lessonId} fee={d.cancel.fee} /> : null}
          <PayLesson lesson={d.lesson} entries={d.entries} />
          <Text variant="label" color={colors.muted}>{ar.lesson.note}</Text>
          {d.note ? <NoteCard note={d.note} /> : <Text color={colors.muted}>{ar.lesson.noNote}</Text>}
        </Screen>
      )}
    </QueryGate>
  );
}

function CancelBox({ lessonId, fee }: { lessonId: string; fee: number }) {
  const repos = useRepos();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string>();
  const cancel = async () => {
    const result = await repos.lessons.cancelByFamily(lessonId);
    if (!result.ok) setError(result.error);
    setAsking(false);
  };
  if (!asking) return <Button kind="danger" label={ar.lesson.cancel} onPress={() => setAsking(true)} />;
  return (
    <Card>
      <Text variant="label">{fee > 0 ? fill(ar.lesson.cancelFee, { fee: formatMoney(fee) }) : ar.lesson.cancelFree}</Text>
      <Row>
        <Button kind="danger" label={ar.lesson.cancelYes} onPress={cancel} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.common.back} onPress={() => setAsking(false)} />
      </Row>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
    </Card>
  );
}
