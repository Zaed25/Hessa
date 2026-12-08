import type { NoteRating } from "../../data/types";
import { router } from "expo-router";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Chip, colors, fonts, radius, Row, space, TAP_MIN, Text } from "@hessa/ui";
import { useQuery, useRepos } from "../../data/provider";
import { ar, errorText } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";

const RATINGS = Object.keys(ar.note.ratings) as NoteRating[];
const inputStyle = { minHeight: TAP_MIN, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, paddingHorizontal: space.md, fontFamily: fonts.regular, fontSize: 16 };

/** T8: a lesson note in under 30 seconds: one tap for the rating, last topic pre-filled (PRD H-F7). */
export function NoteEditorScreen({ lessonId }: { lessonId: string }) {
  const data = useQuery(`note-editor:${lessonId}`, async (repos) => {
    const lesson = await repos.lessons.get(lessonId);
    const [existing, history, student] = await Promise.all([
      repos.notes.forLesson(lessonId),
      lesson ? repos.notes.forStudent(lesson.studentId) : Promise.resolve([]),
      lesson ? repos.students.get(lesson.studentId) : Promise.resolve(undefined),
    ]);
    return { lesson, existing, last: history[0], student };
  });
  return (
    <QueryGate query={data}>
      {({ lesson, existing, last, student }) => !lesson ? <Banner tone="danger" text={ar.lesson.notFound} /> : (
        <NoteForm lessonId={lessonId} title={`${student?.name ?? ""} · ${formatDateTime(lesson.start)}`}
          initial={existing ?? { covered: last?.covered ?? "", homework: "", rating: "good" }} />
      )}
    </QueryGate>
  );
}

function NoteForm({ lessonId, title, initial }: { lessonId: string; title: string; initial: { covered: string; homework: string; rating: NoteRating } }) {
  const repos = useRepos();
  const [covered, setCovered] = useState(initial.covered);
  const [homework, setHomework] = useState(initial.homework);
  const [rating, setRating] = useState<NoteRating>(initial.rating);
  const [error, setError] = useState<string>();
  const save = async () => {
    const result = await repos.notes.save({ lessonId, covered, homework, rating });
    if (result.ok) router.back();
    else setError(result.error);
  };
  return (
    <Screen footer={<Button label={ar.note.save} disabled={!covered.trim()} onPress={save} />}>
      <Text variant="title">{ar.note.title}</Text>
      <Text color={colors.muted}>{title}</Text>
      <Section title={ar.note.rating}>
        <Row wrap>{RATINGS.map((r) => <Chip key={r} label={ar.note.ratings[r]} selected={r === rating} onPress={() => setRating(r)} />)}</Row>
      </Section>
      <Section title={ar.note.covered}>
        <TextInput value={covered} onChangeText={setCovered} accessibilityLabel={ar.note.covered} style={inputStyle} />
      </Section>
      <Section title={ar.note.homework}>
        <TextInput value={homework} onChangeText={setHomework} accessibilityLabel={ar.note.homework} style={inputStyle} />
      </Section>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
    </Screen>
  );
}
