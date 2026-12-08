import { defaultTrialPrice, OFFERING_RULES, parseAmount, type OfferingDraft } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Chip, colors, Row, Text } from "@hessa/ui";
import type { Mode, Named, Offering } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDuration, formatMoney } from "../../lib/format";
import { inputStyle } from "../shared/inputStyle";
import { Section } from "../shared/Section";
import { toggle } from "../shared/toggle";

const MODES: Mode[] = ["teacher_home", "student_home", "online"];
const DEFAULT_DURATION = 60;

export interface OfferingFormProps {
  catalog: { subjects: Named[]; grades: Named[] };
  /** Editing an existing subject: its subject is fixed, and the trial price can be set. */
  initial?: Offering;
  submitLabel: string;
  onSubmit: (draft: OfferingDraft) => void;
  status: { busy: boolean; error?: string };
}

/** Form state, starting from the subject being edited or empty for a new one. */
function useDraft(initial?: Offering) {
  const start = initial ?? { subjectId: "", gradeIds: [], modes: [], durationMin: DEFAULT_DURATION };
  const [subjectId, setSubjectId] = useState(start.subjectId);
  const [gradeIds, setGradeIds] = useState<string[]>(start.gradeIds);
  const [modes, setModes] = useState<Mode[]>(start.modes);
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [trial, setTrial] = useState(initial ? String(initial.trialPrice) : "");
  const [durationMin, setDuration] = useState<number>(start.durationMin);
  const amount = parseAmount(price);
  const draft: OfferingDraft = { subjectId, gradeIds, modes, price: amount, durationMin, trialPrice: trial.trim() === "" ? defaultTrialPrice(amount) : parseAmount(trial) };
  return { draft, price, trial, setSubjectId, setGradeIds, setModes, setPrice, setTrial, setDuration };
}

/** One subject: what, for whom, where, how long and for how much. Shared by setup and T9. */
export function OfferingForm({ catalog, initial, submitLabel, onSubmit, status }: OfferingFormProps) {
  const f = useDraft(initial);
  const { subjectId, gradeIds, modes, price: amount, durationMin } = f.draft;
  const subjects = initial ? catalog.subjects.filter((s) => s.id === initial.subjectId) : catalog.subjects;
  return (
    <>
      <Section title={ar.setup.subject}>
        <Row wrap>{subjects.map((s) => <Chip key={s.id} label={s.name} selected={s.id === subjectId} onPress={() => f.setSubjectId(s.id)} />)}</Row>
      </Section>
      <Section title={ar.setup.grades}>
        <Row wrap>{catalog.grades.map((g) => <Chip key={g.id} label={g.name} selected={gradeIds.includes(g.id)} onPress={() => f.setGradeIds(toggle(gradeIds, g.id))} />)}</Row>
      </Section>
      <Section title={ar.setup.modes}>
        <Row wrap>{MODES.map((m) => <Chip key={m} label={ar.modes[m]} selected={modes.includes(m)} onPress={() => f.setModes(toggle(modes, m))} />)}</Row>
      </Section>
      <Section title={ar.setup.price}>
        <TextInput value={f.price} onChangeText={f.setPrice} keyboardType="number-pad" accessibilityLabel={ar.setup.price} style={inputStyle} />
        {amount && !initial ? <Text variant="caption" color={colors.muted}>{fill(ar.setup.trial, { price: formatMoney(defaultTrialPrice(amount)) })}</Text> : null}
      </Section>
      {initial ? <TrialPrice value={f.trial} onChange={f.setTrial} /> : null}
      <Section title={ar.setup.duration}>
        <Row wrap>{OFFERING_RULES.durations.map((d) => <Chip key={d} label={formatDuration(d)} selected={d === durationMin} onPress={() => f.setDuration(d)} />)}</Row>
      </Section>
      {status.error ? <Banner tone="danger" text={errorText(status.error)} /> : null}
      <Button label={submitLabel} loading={status.busy} onPress={() => onSubmit(f.draft)} />
    </>
  );
}

function TrialPrice({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Section title={ar.offerings.trialPrice}>
      <TextInput value={value} onChangeText={onChange} keyboardType="number-pad" accessibilityLabel={ar.offerings.trialPrice} style={inputStyle} />
      <Text variant="caption" color={colors.muted}>{ar.offerings.trialHint}</Text>
    </Section>
  );
}
