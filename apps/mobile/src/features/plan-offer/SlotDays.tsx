import type { PlanSlot, TeacherSchedule, Weekday } from "@hessa/domain";
import { ScrollView } from "react-native";
import { Chip, Row, space } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { fill, formatClock } from "../../lib/format";
import { Section } from "../shared/Section";

/** Offer times in half hours: fine enough for weekly lessons, short enough to scan. */
const OFFER_STEP_MIN = 30;

function startsFor(schedule: TeacherSchedule, weekday: Weekday, durationMin: number): number[] {
  const starts: number[] = [];
  for (const w of schedule.windows.filter((x) => x.weekday === weekday)) {
    for (let m = Math.ceil(w.startMin / OFFER_STEP_MIN) * OFFER_STEP_MIN; m + durationMin <= w.endMin; m += OFFER_STEP_MIN) starts.push(m);
  }
  return starts;
}

interface Props {
  schedule: TeacherSchedule;
  durationMin: number;
  slots: PlanSlot[];
  onChange: (slots: PlanSlot[]) => void;
}

/** Pick days, then a time for each day: plans can differ per day (PRD 16.4). */
export function SlotDays({ schedule, durationMin, slots, onChange }: Props) {
  const days = [...new Set(schedule.windows.map((w) => w.weekday))].sort((a, b) => ((a + 1) % 7) - ((b + 1) % 7));
  const toggleDay = (weekday: Weekday) => {
    if (slots.some((s) => s.weekday === weekday)) return onChange(slots.filter((s) => s.weekday !== weekday));
    const first = startsFor(schedule, weekday, durationMin)[0];
    if (first !== undefined) onChange([...slots, { weekday, startMin: first }]);
  };
  const setTime = (weekday: Weekday, startMin: number) => onChange(slots.map((s) => (s.weekday === weekday ? { weekday, startMin } : s)));
  return (
    <>
      <Section title={ar.offer.days}>
        <Row wrap>
          {days.map((d) => <Chip key={d} label={ar.format.weekdays[d]!} selected={slots.some((s) => s.weekday === d)} onPress={() => toggleDay(d)} />)}
        </Row>
      </Section>
      {slots.map((slot) => (
        <Section key={slot.weekday} title={fill(ar.offer.timeFor, { day: ar.format.weekdays[slot.weekday]! })}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {startsFor(schedule, slot.weekday, durationMin).map((m) => (
              <Chip key={m} label={formatClock(m)} selected={m === slot.startMin} onPress={() => setTime(slot.weekday, m)} />
            ))}
          </ScrollView>
        </Section>
      ))}
    </>
  );
}
