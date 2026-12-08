import type { CancellationPolicy } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Card, Chip, colors, Row, Text } from "@hessa/ui";
import { ar, errorText } from "../../i18n/ar";
import { inputStyle } from "../shared/inputStyle";
import { Section } from "../shared/Section";
import { useSave, type SetupData } from "./useSetup";

const POLICIES: CancellationPolicy[] = ["none", "half", "full"];
const BIO_HEIGHT = 88;

/** "كمّل ملفك": optional extras after setup. Photo and verification need uploads, so they wait. */
export function ProfileTodo({ data }: { data: SetupData }) {
  const [bio, setBio] = useState(data.teacher?.bio ?? "");
  const [policy, setPolicy] = useState<CancellationPolicy>(data.teacher?.policy ?? "half");
  const [saved, setSaved] = useState(false);
  const { save, error, busy } = useSave();
  const submit = async () => setSaved(await save((r) => r.teachers.setProfile({ teacherId: data.teacherId, bio, policy })));
  return (
    <Card>
      <Text variant="label">{ar.setup.todoTitle}</Text>
      <Section title={ar.setup.bio}>
        <TextInput value={bio} onChangeText={setBio} multiline accessibilityLabel={ar.setup.bio} placeholder={ar.setup.bioHint} style={[inputStyle, { minHeight: BIO_HEIGHT, paddingVertical: 8 }]} />
      </Section>
      <Section title={ar.setup.policy}>
        <Row wrap>{POLICIES.map((p) => <Chip key={p} label={ar.teacher.policy[p]} selected={p === policy} onPress={() => setPolicy(p)} />)}</Row>
      </Section>
      <Text variant="caption" color={colors.muted}>{ar.setup.photo}</Text>
      <Text variant="caption" color={colors.muted}>{ar.setup.verify}</Text>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      {saved ? <Banner tone="success" text={ar.setup.saved} /> : null}
      <Button kind="secondary" label={ar.setup.saveProfile} loading={busy} onPress={submit} />
    </Card>
  );
}
