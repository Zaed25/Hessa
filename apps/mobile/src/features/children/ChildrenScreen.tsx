import { router } from "expo-router";
import { Pressable } from "react-native";
import { Button, Card, childColors, colors, EmptyState, Row, TAP_MIN, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import type { Lesson, ProgressNote, Student } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime, formatMoney } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { ArchivedChildren } from "./ArchivedChildren";
import { ReviewPrompts } from "../reviews/ReviewPrompts";
import { WaitingLinks } from "./WaitingLinks";

function useChildren(guardianId: string) {
  return useQuery(`children-hub:${guardianId}`, async (repos) => {
    const [children, teachers, grades] = await Promise.all([repos.students.byGuardian(guardianId), repos.teachers.list(), repos.catalog.grades()]);
    const ids = children.map((c) => c.id);
    const [pairs, lessons, notes] = await Promise.all([
      repos.ledger.pairsForStudents(ids),
      Promise.all(ids.map((id) => repos.lessons.byStudent(id))).then((l) => l.flat()),
      Promise.all(ids.map((id) => repos.notes.forStudent(id))).then((n) => n.flat()),
    ]);
    return { children, teachers, grades, pairs, lessons, notes };
  });
}

type Hub = NonNullable<ReturnType<typeof useChildren>["data"]>;

/** Home for families (PRD §19.4): per child the next lesson, the last note, and what's left with each teacher. */
export function ChildrenScreen() {
  const { session, now } = useDemo();
  const data = useChildren(session.userId);
  return (
    <Screen>
      <WaitingLinks guardianId={session.userId} />
      <ReviewPrompts />
      <QueryGate query={data}>
        {(hub) => hub.children.length === 0 ? <EmptyState title={ar.children.empty} body={ar.children.emptyBody} /> : hub.children.map((child, i) => (
          <ChildCard key={child.id} child={child} hub={hub} now={now} color={childColors[i % childColors.length]!} />
        ))}
      </QueryGate>
      <Button kind="secondary" label={ar.child.add} onPress={() => router.push("/child/new")} />
      <ArchivedChildren guardianId={session.userId} />
    </Screen>
  );
}

function ChildCard({ child, hub, now, color }: { child: Student; hub: Hub; now: number; color: string }) {
  const next = hub.lessons.filter((l) => l.studentId === child.id && l.status === "scheduled" && l.start > now).sort((a, b) => a.start - b.start)[0];
  const note = hub.notes.filter((n) => n.studentId === child.id).sort((a, b) => b.at - a.at)[0];
  const teacherName = (id: string) => hub.teachers.find((t) => t.id === id)?.name ?? "";
  return (
    <Card style={{ borderStartWidth: 6, borderStartColor: color }}>
      <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
        <Text variant="heading">{`${child.name} · ${nameOf(hub.grades, child.gradeId)}`}</Text>
        <Button compact kind="ghost" label={ar.child.edit} accessibilityLabel={`${ar.child.edit} · ${child.name}`} onPress={() => router.push({ pathname: "/child/[id]", params: { id: child.id } })} />
      </Row>
      <NextLesson lesson={next} teacherName={next ? teacherName(next.teacherId) : ""} />
      <LastNote note={note} childId={child.id} />
      {hub.pairs.filter((p) => p.studentId === child.id).map((p) => (
        <Pressable key={p.teacherId} accessibilityRole="button" style={{ minHeight: TAP_MIN, justifyContent: "center" }}
          onPress={() => router.push({ pathname: "/ledger/[teacherId]/[studentId]", params: { teacherId: p.teacherId, studentId: child.id } })}>
          <Row style={{ justifyContent: "space-between" }}>
            <Text variant="label">{`${ar.ledger.open} · ${teacherName(p.teacherId)}`}</Text>
            <Text color={p.summary.balance > 0 ? colors.brand800 : colors.success}>
              {p.summary.balance > 0 ? fill(ar.ledger.owes, { amount: formatMoney(p.summary.balance) }) : ar.ledger.settled}
            </Text>
          </Row>
        </Pressable>
      ))}
    </Card>
  );
}

function NextLesson({ lesson, teacherName }: { lesson: Lesson | undefined; teacherName: string }) {
  if (!lesson) return <Text color={colors.muted}>{ar.children.noNext}</Text>;
  return <Text>{fill(ar.children.next, { time: formatDateTime(lesson.start), teacher: teacherName })}</Text>;
}

/** The last note opens all notes, so the card needs no separate "الملاحظات" button. */
function LastNote({ note, childId }: { note: ProgressNote | undefined; childId: string }) {
  if (!note) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityHint={ar.ledger.notes} style={{ minHeight: TAP_MIN, justifyContent: "center" }}
      onPress={() => router.push({ pathname: "/notes/[studentId]", params: { studentId: childId } })}>
      <Text color={colors.muted}>{fill(ar.children.lastNote, { covered: note.covered })}</Text>
      <Text variant="label" color={colors.brand800}>{ar.children.allNotes}</Text>
    </Pressable>
  );
}
