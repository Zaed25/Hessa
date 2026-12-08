import { router } from "expo-router";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Card, Chip, colors, fonts, radius, Row, space, TAP_MIN, Text } from "@hessa/ui";
import type { Mode, Offering } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { ShareLink } from "./ShareLink";
import { useAddStudent, useAddStudentData } from "./useAddStudent";

type Data = NonNullable<ReturnType<typeof useAddStudentData>["data"]>;

const inputStyle = { minHeight: TAP_MIN, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, paddingHorizontal: space.md, fontFamily: fonts.regular, fontSize: 16 };

/** "ضيف طالب" (PRD §19.4): name, grade, guardian's mobile, then share the link. Target: under 90 seconds. */
export function AddStudentScreen() {
  const data = useAddStudentData();
  const adding = useAddStudent();
  return (
    <Screen>
      <QueryGate query={data}>
        {(d) => adding.invite ? <Added data={d} adding={adding} /> : <Form data={d} adding={adding} />}
      </QueryGate>
    </Screen>
  );
}

function Form({ data, adding }: { data: Data; adding: ReturnType<typeof useAddStudent> }) {
  const [name, setName] = useState("");
  const [offering, setOffering] = useState<Offering | undefined>(data.offerings[0]);
  const [gradeId, setGradeId] = useState(onlyOne(offering?.gradeIds) ?? "");
  const [mode, setMode] = useState<Mode | undefined>(offering?.modes[0]);
  const pick = (o: Offering) => {
    setOffering(o);
    setGradeId(onlyOne(o.gradeIds) ?? "");
    setMode(o.modes[0]);
  };
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const save = () => offering && adding.save({ teacherId: offering.teacherId, name, gradeId, offeringId: offering.id, mode: mode ?? offering.modes[0]!, guardianPhone: phone, notes });
  return (
    <>
      <Text variant="title">{ar.invite.addTitle}</Text>
      <Text color={colors.muted}>{ar.invite.addHint}</Text>
      <Section title={ar.invite.name}>
        <TextInput value={name} onChangeText={setName} accessibilityLabel={ar.invite.name} style={inputStyle} />
      </Section>
      {data.offerings.length > 1 ? (
        <Section title={ar.invite.subject}>
          <Row wrap>{data.offerings.map((o) => <Chip key={o.id} label={nameOf(data.subjects, o.subjectId)} selected={o.id === offering?.id} onPress={() => pick(o)} />)}</Row>
        </Section>
      ) : null}
      <Section title={ar.invite.grade}>
        <Row wrap>{(offering?.gradeIds ?? []).map((g) => <Chip key={g} label={nameOf(data.grades, g)} selected={g === gradeId} onPress={() => setGradeId(g)} />)}</Row>
      </Section>
      {offering && offering.modes.length > 1 ? (
        <Section title={ar.invite.mode}>
          <Row wrap>{offering.modes.map((m) => <Chip key={m} label={ar.modes[m]} selected={m === mode} onPress={() => setMode(m)} />)}</Row>
        </Section>
      ) : null}
      <Section title={ar.invite.guardianPhone}>
        <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" accessibilityLabel={ar.invite.guardianPhone} style={inputStyle} />
        <Text variant="caption" color={colors.muted}>{ar.invite.phoneHint}</Text>
      </Section>
      <Section title={ar.invite.notes}>
        <TextInput value={notes} onChangeText={setNotes} accessibilityLabel={ar.invite.notes} style={inputStyle} />
      </Section>
      {adding.error ? <Banner tone="danger" text={errorText(adding.error)} /> : null}
      <Button label={ar.invite.save} loading={adding.busy} onPress={save} />
    </>
  );
}

const onlyOne = <T,>(items: T[] | undefined): T | undefined => (items?.length === 1 ? items[0] : undefined);

function Added({ data, adding }: { data: Data; adding: ReturnType<typeof useAddStudent> }) {
  const invite = adding.invite!;
  return (
    <Card>
      <Text variant="title">{fill(ar.invite.addedTitle, { name: adding.childName })}</Text>
      <Text color={colors.muted}>{ar.invite.shareHint}</Text>
      <ShareLink invite={invite} teacherName={data.teacher?.name ?? ""} childName={adding.childName} />
      <Button kind="ghost" label={ar.invite.done} onPress={() => router.back()} />
    </Card>
  );
}
