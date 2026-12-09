import { AVAILABILITY_RULES, type TeacherSchedule, type WeeklyWindow, type Weekday } from "@hessa/domain";
import { useState } from "react";
import { Banner, Button, Card, Chip, Row, Text } from "@hessa/ui";
import type { Lesson } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { formatDateTime, formatNumber } from "../../lib/format";
import { Section } from "../shared/Section";
import { TimeStepper } from "../shared/TimeStepper";
import { WEEK } from "../shared/week";
import { useSave } from "../teacher-setup/useSetup";
import type { HoursData } from "./useHours";

const GAPS = Array.from({ length: AVAILABILITY_RULES.maxGapMin / AVAILABILITY_RULES.slotStepMin + 1 }, (_, i) => i * AVAILABILITY_RULES.slotStepMin);
const MAXES = [undefined, 2, 3, 4, 5, 6, 8];
const DEFAULT_DAY = { startMin: 16 * 60, endMin: 21 * 60 };

/** One range per day; days without a range are off. Booked lessons are never cancelled here. */
export function WeekEditor({ data }: { data: HoursData & { schedule: TeacherSchedule } }) {
  const [windows, setWindows] = useState<WeeklyWindow[]>(data.schedule.windows);
  const [gapMin, setGap] = useState(data.schedule.gapMin);
  const [max, setMax] = useState(data.schedule.maxLessonsPerDay);
  const [outside, setOutside] = useState<Lesson[]>();
  const { save, error, busy } = useSave();
  const dayOf = (d: Weekday) => windows.find((w) => w.weekday === d);
  const setDay = (d: Weekday, w?: Omit<WeeklyWindow, "weekday">) => setWindows([...windows.filter((x) => x.weekday !== d), ...(w ? [{ weekday: d, ...w }] : [])]);
  const submit = () => void save(async (r) => {
    const result = await r.teachers.setSchedule({ teacherId: data.teacherId, schedule: { ...data.schedule, windows, gapMin, maxLessonsPerDay: max } });
    if (result.ok) setOutside(await r.teachers.outsideHours({ teacherId: data.teacherId, windows }));
    return result;
  });
  return (
    <Card>
      <Text variant="heading">{ar.hours.weekTitle}</Text>
      {WEEK.map((d) => <DayRow key={d} day={d} window={dayOf(d)} onChange={(w) => setDay(d, w)} />)}
      <Section title={ar.hours.gap}>
        <Row wrap>{GAPS.map((g) => <Chip key={g} label={g === 0 ? ar.hours.gapNone : formatNumber(g)} selected={g === gapMin} onPress={() => setGap(g)} />)}</Row>
      </Section>
      <Section title={ar.hours.maxPerDay}>
        <Row wrap>{MAXES.map((m) => <Chip key={m ?? 0} label={m ? formatNumber(m) : ar.hours.noMax} selected={m === max} onPress={() => setMax(m)} />)}</Row>
      </Section>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      {outside ? <Outside lessons={outside} /> : null}
      <Button label={ar.hours.saveWeek} loading={busy} onPress={submit} />
    </Card>
  );
}

function DayRow({ day, window, onChange }: { day: Weekday; window?: WeeklyWindow; onChange: (w?: Omit<WeeklyWindow, "weekday">) => void }) {
  const name = ar.format.weekdays[day]!;
  return (
    <Section title={name}>
      <Chip label={window ? name : ar.hours.off} selected={!!window} onPress={() => onChange(window ? undefined : DEFAULT_DAY)} />
      {window ? (
        <>
          <TimeStepper label={`${name} · ${ar.setup.from}`} value={window.startMin} onChange={(startMin) => onChange({ ...window, startMin })} />
          <TimeStepper label={`${name} · ${ar.setup.to}`} value={window.endMin} onChange={(endMin) => onChange({ ...window, endMin })} />
        </>
      ) : null}
    </Section>
  );
}

function Outside({ lessons }: { lessons: Lesson[] }) {
  if (lessons.length === 0) return <Banner tone="success" text={ar.hours.savedWeek} />;
  return (
    <>
      <Banner tone="warning" text={`${ar.hours.outsideTitle}. ${ar.hours.outsideBody}`} />
      {lessons.map((l) => <Text key={l.id}>{formatDateTime(l.start)}</Text>)}
    </>
  );
}
