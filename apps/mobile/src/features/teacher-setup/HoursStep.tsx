import { weeklyHours, type Weekday } from "@hessa/domain";
import { useState } from "react";
import { Banner, Button, Chip, colors, Row, Text } from "@hessa/ui";
import { ar, errorText } from "../../i18n/ar";
import { Section } from "../shared/Section";
import { TimeStepper } from "../shared/TimeStepper";
import { WEEK } from "../shared/week";
import { toggle } from "../shared/toggle";
import { useSave, type SetupData } from "./useSetup";

const DEFAULT_START = 16 * 60;
const DEFAULT_END = 21 * 60;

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
