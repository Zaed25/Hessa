import type { ChildDraft } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Chip, colors, Row, Text } from "@hessa/ui";
import type { Named } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { inputStyle } from "../shared/inputStyle";
import { Section } from "../shared/Section";

interface Props {
  catalog: { grades: Named[]; areas: Named[] };
  initial: ChildDraft;
  status: { busy: boolean; error?: string };
  onSubmit: (draft: ChildDraft) => void;
}

/** Name, grade and area: what search needs, nothing more. A child's number is never asked for. */
export function ChildForm({ catalog, initial, status, onSubmit }: Props) {
  const [draft, setDraft] = useState(initial);
  const set = (patch: Partial<ChildDraft>) => setDraft({ ...draft, ...patch });
  return (
    <>
      <Section title={ar.child.name}>
        <TextInput value={draft.name} onChangeText={(name) => set({ name })} accessibilityLabel={ar.child.name} style={inputStyle} />
      </Section>
      <Section title={ar.child.grade}>
        <Row wrap>{catalog.grades.map((g) => <Chip key={g.id} label={g.name} selected={g.id === draft.gradeId} onPress={() => set({ gradeId: g.id })} />)}</Row>
      </Section>
      <Section title={ar.child.area}>
        <Row wrap>{catalog.areas.map((a) => <Chip key={a.id} label={a.name} selected={a.id === draft.areaId} onPress={() => set({ areaId: a.id })} />)}</Row>
        <Text variant="caption" color={colors.muted}>{ar.child.areaHint}</Text>
      </Section>
      {status.error ? <Banner tone="danger" text={errorText(status.error)} /> : null}
      <Button label={ar.child.save} loading={status.busy} onPress={() => onSubmit(draft)} />
    </>
  );
}
