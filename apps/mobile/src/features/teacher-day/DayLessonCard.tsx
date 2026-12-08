import { canRecord, canWriteNote } from "@hessa/domain";
import { router } from "expo-router";
import { Badge, Banner, Button, Card, colors, Row, Text } from "@hessa/ui";
import type { Lesson } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDayLabel, formatMoney, formatTime } from "../../lib/format";
import { MoreToggle } from "../shared/MoreToggle";
import type { useRecordLesson } from "./useTeacherDay";

type Recorder = ReturnType<typeof useRecordLesson>;

interface Props {
  lesson: Lesson;
  studentName: string;
  subjectName: string;
  place: string;
  now: number;
  showDay?: boolean;
  recorder: Recorder;
}

function statusLabel(lesson: Lesson, now: number): string {
  if (lesson.status === "scheduled" && lesson.end <= now) return ar.day.awaitingOne;
  return ar.day.status[lesson.status];
}

export function DayLessonCard({ lesson, studentName, subjectName, place, now, showDay = false, recorder }: Props) {
  const open = lesson.status === "scheduled";

  return (
    <Card style={{ opacity: open ? 1 : 0.75 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="heading">{`${formatTime(lesson.start)} – ${formatTime(lesson.end)}`}</Text>
        <Row>
          {lesson.isTrial ? <Badge tone="brand" label={ar.day.trial} /> : null}
          <Badge tone={open && lesson.start <= now ? "warning" : "neutral"} label={statusLabel(lesson, now)} />
        </Row>
      </Row>
      {showDay ? <Text variant="caption" color={colors.warning}>{formatDayLabel(lesson.start, now)}</Text> : null}
      <Text variant="label">{`${studentName} · ${subjectName}`}</Text>
      <Text variant="caption" color={colors.muted}>{place}</Text>
      {open ? <RecordActions lesson={lesson} now={now} recorder={recorder} /> : null}
      {canWriteNote(lesson.status) ? (
        <Button kind="secondary" label={ar.note.write} accessibilityLabel={`${ar.note.write} · ${studentName}`} onPress={() => router.push({ pathname: "/note/[lessonId]", params: { lessonId: lesson.id } })} />
      ) : null}
      <RecordNotice lessonId={lesson.id} recorder={recorder} />
    </Card>
  );
}

/** Before the start a teacher can only apologise; after it, record what happened (PRD H-T5). Apologising sits behind "⋯" (§19.7). */
function RecordActions({ lesson, now, recorder }: { lesson: Lesson; now: number; recorder: Recorder }) {
  const record = (status: Lesson["status"]) => () => recorder.record(lesson.id, status);
  const busy = recorder.busyId === lesson.id;
  const started = canRecord({ lesson, status: "done", now }).ok;
  const apologize = (
    <MoreToggle label={ar.day.more}>
      <Button kind="danger" label={ar.day.apologize} disabled={busy} onPress={record("teacher_cancelled")} />
    </MoreToggle>
  );
  if (!started) return apologize;
  return (
    <>
      <Row wrap>
        <Button label={ar.day.done} loading={busy} onPress={record("done")} style={{ flexGrow: 1 }} />
        <Button kind="secondary" label={ar.day.absent} disabled={busy} onPress={record("student_absent")} />
      </Row>
      {apologize}
    </>
  );
}

function RecordNotice({ lessonId, recorder }: { lessonId: string; recorder: Recorder }) {
  const notice = recorder.notice?.lessonId === lessonId ? recorder.notice : undefined;
  if (!notice) return null;
  if (notice.error) return <Banner tone="danger" text={errorText(notice.error)} />;
  const text = notice.amount ? fill(ar.day.recorded, { amount: formatMoney(notice.amount) }) : ar.day.recordedNoCharge;
  return <Banner tone="success" text={text} />;
}
