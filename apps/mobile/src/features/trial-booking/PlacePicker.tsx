import { Chip, Row } from "@hessa/ui";
import type { Mode } from "../../data/types";
import { ar } from "../../i18n/ar";
import { Section } from "../shared/Section";

/** Only shown when the teacher offers more than one place that works for this child. */
export function PlacePicker({ modes, mode, onPick }: { modes: Mode[]; mode: Mode; onPick: (mode: Mode) => void }) {
  if (modes.length < 2) return null;
  return (
    <Section title={ar.booking.place}>
      <Row wrap>
        {modes.map((m) => <Chip key={m} label={ar.modes[m]} selected={m === mode} onPress={() => onPick(m)} />)}
      </Row>
    </Section>
  );
}
