import { MINUTES_PER_DAY, weeklyHours, type Weekday } from "@hessa/domain";
import { useState } from "react";
import { Banner, Button, Chip, colors, Row, Text } from "@hessa/ui";
import { ar, errorText } from "../../i18n/ar";
import { formatClock } from "../../lib/format";
import { Section } from "../shared/Section";
import { toggle } from "../shared/toggle";
import { useSave, type SetupData } from "./useSetup";

/** Saturday first, as the Syrian week runs. */
const WEEK: Weekday[] = [6, 0, 1, 2, 3, 4, 5];
const STEP_MIN = 30;
const DEFAULT_START = 16 * 60;
const DEFAULT_END = 21 * 60;
/** The last end time offered is 23:30, so the stepper never shows a midnight that reads as morning. */
const LATEST = MINUTES_PER_DAY - STEP_MIN;

/** Step 3: one time range for the chosen days. "أوقاتي" (T4) refines each day later. */
export function HoursStep({ data }: { data: SetupData }) {
  const [days, setDays] = useState<Weekday[]>([]);
  const [startMin, setStart] = useState(DEFAULT_START);
  const [endMin, setEnd] = useState(DEFAULT_END);
  const { save, error, busy } = useSave();
  const submit = () => save(async (r) => {
    const lessonMin = Math.min(...data.offerings.map((o) => o.durationMin));
    const windows = weeklyHours({ days, startMin, endMin, lessonMin });
    if (!windows.ok) return windows;
    const schedule = { ...(data.teacher?.schedule ?? { exceptions: [], gapMin: 15 }), windows: windows.value };
    return r.teachers.setSchedule({ teacherId: data.teacherId, schedule });
  });
  return (
    <>
      <Text variant="title">{ar.setup.hoursTitle}</Text>
      <Section title={ar.setup.days}>
        <Row wrap>{WEEK.map((d) => <Chip key={d} label={ar.format.weekdays[d]!} selected={days.includes(d)} onPress={() => setDays(toggle(days, d))} />)}</Row>
      </Section>
      <TimeStepper label={ar.setup.from} value={startMin} onChange={setStart} />
      <TimeStepper label={ar.setup.to} value={endMin} onChange={setEnd} />
      <Text variant="caption" color={colors.muted}>{ar.setup.hoursHint}</Text>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button label={ar.setup.next} loading={busy} onPress={submit} />
    </>
  );
}

function TimeStepper({ label, value, onChange }: { label: string; value: number; onChange: (min: number) => void }) {
  const clamp = (m: number) => Math.min(LATEST, Math.max(0, m));
  return (
    <Section title={label}>
      <Row>
        <Button compact kind="secondary" label={ar.setup.earlier} accessibilityLabel={`${label} ${ar.setup.earlier}`} onPress={() => onChange(clamp(value - STEP_MIN))} />
        <Text variant="label" accessibilityLiveRegion="polite">{formatClock(value)}</Text>
        <Button compact kind="secondary" label={ar.setup.later} accessibilityLabel={`${label} ${ar.setup.later}`} onPress={() => onChange(clamp(value + STEP_MIN))} />
      </Row>
    </Section>
  );
}
