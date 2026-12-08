import { defaultTrialPrice, OFFERING_RULES, parseAmount } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Chip, colors, Row, Text } from "@hessa/ui";
import type { Mode } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDuration, formatMoney } from "../../lib/format";
import { inputStyle } from "../shared/inputStyle";
import { Section } from "../shared/Section";
import { toggle } from "./toggle";
import { useSave, type SetupData } from "./useSetup";

const MODES: Mode[] = ["teacher_home", "student_home", "online"];
const DEFAULT_DURATION = 60;

/** Step 1: one subject, its grades and places, price and length. More subjects come later. */
export function OfferingStep({ data }: { data: SetupData }) {
  const [subjectId, setSubjectId] = useState("");
  const [gradeIds, setGradeIds] = useState<string[]>([]);
  const [modes, setModes] = useState<Mode[]>([]);
  const [price, setPrice] = useState("");
  const [durationMin, setDuration] = useState<number>(DEFAULT_DURATION);
  const { save, error, busy } = useSave();
  const amount = parseAmount(price);
  const submit = () => save((r) => r.teachers.addOffering({ teacherId: data.teacherId, subjectId, gradeIds, modes, price: amount, durationMin }));
  return (
    <>
      <Text variant="title">{ar.setup.offeringTitle}</Text>
      <Section title={ar.setup.subject}>
        <Row wrap>{data.subjects.map((s) => <Chip key={s.id} label={s.name} selected={s.id === subjectId} onPress={() => setSubjectId(s.id)} />)}</Row>
      </Section>
      <Section title={ar.setup.grades}>
        <Row wrap>{data.grades.map((g) => <Chip key={g.id} label={g.name} selected={gradeIds.includes(g.id)} onPress={() => setGradeIds(toggle(gradeIds, g.id))} />)}</Row>
      </Section>
      <Section title={ar.setup.modes}>
        <Row wrap>{MODES.map((m) => <Chip key={m} label={ar.modes[m]} selected={modes.includes(m)} onPress={() => setModes(toggle(modes, m))} />)}</Row>
      </Section>
      <Section title={ar.setup.price}>
        <TextInput value={price} onChangeText={setPrice} keyboardType="number-pad" accessibilityLabel={ar.setup.price} style={inputStyle} />
        {amount ? <Text variant="caption" color={colors.muted}>{fill(ar.setup.trial, { price: formatMoney(defaultTrialPrice(amount)) })}</Text> : null}
      </Section>
      <Section title={ar.setup.duration}>
        <Row wrap>{OFFERING_RULES.durations.map((d) => <Chip key={d} label={formatDuration(d)} selected={d === durationMin} onPress={() => setDuration(d)} />)}</Row>
      </Section>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button label={ar.setup.next} loading={busy} onPress={submit} />
    </>
  );
}
