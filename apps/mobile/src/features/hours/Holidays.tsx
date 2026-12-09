import { addDays, AVAILABILITY_RULES, toLocal, type ScheduleException, type TeacherSchedule } from "@hessa/domain";
import { useState } from "react";
import { ScrollView } from "react-native";
import { Banner, Button, Card, Chip, colors, space, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatClock, formatDate, formatDateTime, formatDayLabel, formatNumber } from "../../lib/format";
import { TimeStepper } from "../shared/TimeStepper";
import { useSave } from "../teacher-setup/useSetup";
import type { HoursData } from "./useHours";

/** A day off can be set as far ahead as families can book. */
const DAYS_SHOWN = AVAILABILITY_RULES.horizonDays;
/** Part of a day starts as the usual after-school evening; the teacher moves it. */
const PART_DAY_DEFAULT = { startMin: 16 * 60, endMin: 19 * 60 };

/** Days off: pick a day (whole or part), see which lessons it cancels, then confirm. */
export function Holidays({ data }: { data: HoursData & { schedule: TeacherSchedule } }) {
  const { now } = useDemo();
  const today = toLocal(now).date;
  const upcoming = data.schedule.exceptions.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const [adding, setAdding] = useState(false);
  return (
    <Card>
      <Text variant="heading">{ar.hours.holidaysTitle}</Text>
      {upcoming.length === 0 ? <Text color={colors.muted}>{ar.hours.noHolidays}</Text> : upcoming.map((e) => <HolidayRow key={`${e.date}-${e.startMin ?? 0}`} exception={e} teacherId={data.teacherId} />)}
      {adding ? <AddHoliday teacherId={data.teacherId} today={today} onDone={() => setAdding(false)} /> : <Button kind="secondary" label={ar.hours.addHoliday} onPress={() => setAdding(true)} />}
    </Card>
  );
}

const describe = (e: ScheduleException) =>
  e.startMin === undefined ? `${formatDate(e.date)} · ${ar.hours.wholeDay}` : `${formatDate(e.date)} · ${formatClock(e.startMin)} – ${formatClock(e.endMin ?? 0)}`;

function HolidayRow({ exception, teacherId }: { exception: ScheduleException; teacherId: string }) {
  const { save, busy } = useSave();
  return (
    <>
      <Text>{describe(exception)}</Text>
      <Button compact kind="ghost" label={ar.hours.holidayRemove} accessibilityLabel={`${ar.hours.holidayRemove} · ${describe(exception)}`} loading={busy} onPress={() => void save((r) => r.teachers.removeHoliday({ teacherId, date: exception.date, startMin: exception.startMin }))} />
    </>
  );
}

function AddHoliday({ teacherId, today, onDone }: { teacherId: string; today: string; onDone: () => void }) {
  const { now } = useDemo();
  const [date, setDate] = useState(addDays(today, 1));
  const [part, setPart] = useState<{ startMin: number; endMin: number }>();
  const exception: ScheduleException = { date, ...part };
  const preview = useQuery(`holiday-preview:${teacherId}:${JSON.stringify(exception)}`, (r) => r.teachers.previewHoliday({ teacherId, exception }));
  const { save, error, busy } = useSave();
  const [done, setDone] = useState<number>();
  const confirm = () => void save(async (r) => {
    const result = await r.teachers.addHoliday({ teacherId, exception });
    if (result.ok) setDone(result.value.cancelled);
    return result;
  });
  if (done !== undefined) return <><Banner tone="success" text={fill(ar.hours.holidayAdded, { count: formatNumber(done) })} /><Button kind="ghost" label={ar.invite.done} onPress={onDone} /></>;
  return (
    <>
      <Text variant="label">{ar.hours.holidayDate}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i)).map((d) => <Chip key={d} label={formatDayLabel(Date.parse(`${d}T12:00:00Z`), now)} selected={d === date} onPress={() => setDate(d)} />)}
      </ScrollView>
      <Chip label={part ? ar.hours.partDay : ar.hours.wholeDay} selected={!!part} onPress={() => setPart(part ? undefined : PART_DAY_DEFAULT)} />
      {part ? <TimeStepper label={ar.setup.from} value={part.startMin} onChange={(startMin) => setPart({ ...part, startMin })} /> : null}
      {part ? <TimeStepper label={ar.setup.to} value={part.endMin} onChange={(endMin) => setPart({ ...part, endMin })} /> : null}
      <HitList preview={preview.data} />
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button label={ar.hours.holidayConfirm} loading={busy} onPress={confirm} />
    </>
  );
}

function HitList({ preview }: { preview?: { lessons: { id: string; start: number }[]; late: number } }) {
  if (!preview) return null;
  if (preview.lessons.length === 0) return <Text color={colors.muted}>{ar.hours.holidayNone}</Text>;
  return (
    <>
      <Banner tone="warning" text={ar.hours.holidayHits} />
      {preview.lessons.map((l) => <Text key={l.id}>{formatDateTime(l.start)}</Text>)}
      {preview.late > 0 ? <Text color={colors.danger}>{ar.hours.holidayLate}</Text> : null}
    </>
  );
}
