import { isAwaitingRecord, toLocal, type DayLesson, type RosterEntry } from "@hessa/domain";
import { useEffect } from "react";
import { View } from "react-native";
import { space } from "@hessa/ui";
import type { Lesson, Student } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDayLabel } from "../../lib/format";
import { AssistantCard } from "./AssistantCard";
import { AssistantInput } from "./AssistantInput";
import { useTeacherAssistant } from "./useTeacherAssistant";

interface Props {
  teacherId: string;
  now: number;
  lessons: Lesson[];
  students: Student[];
  /** "شو عندي اليوم؟" brings the day list back to today. */
  onShowDay: () => void;
}

function stateOf(l: Lesson, now: number): DayLesson["state"] {
  if (l.status === "scheduled") return l.start <= now ? "open" : "upcoming";
  return l.status === "done" ? "done" : "closed";
}

/** The day's assistant, pinned under "يومي": one sentence instead of three screens (strategy habit 1). */
export function DayAssistant({ teacherId, now, lessons, students, onShowDay }: Props) {
  const date = toLocal(now).date;
  // Today's lessons plus earlier ones still waiting to be recorded, in time order.
  const today = lessons.filter((l) => toLocal(l.start).date === date || isAwaitingRecord(l, now)).sort((a, b) => a.start - b.start);
  const roster: RosterEntry[] = students.map((s) => ({ id: s.id, name: s.name }));
  const assistant = useTeacherAssistant({ teacherId, roster, today: today.map((l) => ({ id: l.id, studentId: l.studentId, state: stateOf(l, now) })) });
  const showDay = assistant.state.kind === "plan" && assistant.state.plan.showDay;
  useEffect(() => {
    if (showDay) onShowDay();
  }, [showDay, onShowDay]);

  const whenOf = (lessonId: string) => {
    const l = today.find((x) => x.id === lessonId);
    return l && toLocal(l.start).date !== date ? formatDayLabel(l.start, now) : "";
  };
  const first = roster.find((s) => s.id === today[0]?.studentId)?.name ?? roster[0]?.name ?? "";
  const examples = first ? (["absent", "paid", "done"] as const).map((k) => fill(ar.assistant.example[k], { name: first })) : [];
  return (
    <View style={{ gap: space.sm }}>
      <AssistantCard state={assistant.state} roster={roster} sampleName={first} whenOf={whenOf} onConfirm={assistant.confirm} onChoose={assistant.choose} onClose={assistant.reset} />
      <AssistantInput key={assistant.state.kind === "saved" ? "saved" : "input"} placeholder={ar.assistant.placeholder} label={ar.assistant.inputLabel} quiet={assistant.state.kind === "plan"} busy={assistant.state.kind === "busy"} examples={examples} onSubmit={assistant.ask} />
    </View>
  );
}
