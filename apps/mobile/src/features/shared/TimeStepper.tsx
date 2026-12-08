import { MINUTES_PER_DAY } from "@hessa/domain";
import { Button, Row, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { formatClock } from "../../lib/format";
import { Section } from "./Section";

const STEP_MIN = 30;
/** The last time offered is 23:30, so the stepper never shows a midnight that reads as morning. */
const LATEST = MINUTES_PER_DAY - STEP_MIN;

/** A time of day moved in half-hour steps: easier on a phone than a picker. */
export function TimeStepper({ label, value, onChange }: { label: string; value: number; onChange: (min: number) => void }) {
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
