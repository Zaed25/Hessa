import type { AccountRole } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Button, Chip, colors, Row, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { Section } from "../shared/Section";
import { inputStyle } from "../shared/inputStyle";
import type { SignIn } from "./useSignIn";

type Gender = "male" | "female";

/** A new number: who they are, 18 or older, a name, and an area (families) or أستاذ/آنسة (teachers). */
export function SignUp({ flow }: { flow: SignIn }) {
  const [role, setRole] = useState<AccountRole>();
  const [name, setName] = useState("");
  const [adult, setAdult] = useState(false);
  const [gender, setGender] = useState<Gender>();
  const [areaId, setAreaId] = useState<string>();
  return (
    <>
      <Text variant="title">{ar.auth.newTitle}</Text>
      <Section title={ar.auth.who}>
        <Row wrap>
          <Chip label={ar.auth.roleGuardian} selected={role === "guardian"} onPress={() => setRole("guardian")} />
          <Chip label={ar.auth.roleTeacher} selected={role === "teacher"} onPress={() => setRole("teacher")} />
        </Row>
      </Section>
      {role ? (
        <>
          <Section title={ar.auth.name}>
            <TextInput value={name} onChangeText={setName} autoComplete="name" accessibilityLabel={ar.auth.name} style={inputStyle} />
          </Section>
          {role === "teacher" ? <GenderPick value={gender} onChange={setGender} /> : <AreaPick value={areaId} onChange={setAreaId} />}
          <Chip label={ar.auth.adult} selected={adult} onPress={() => setAdult(!adult)} />
          <Text variant="caption" color={colors.muted}>{ar.auth.adultHint}</Text>
          <Button label={ar.auth.start} loading={flow.busy} onPress={() => flow.signUp({ role, name, gender, areaId, adult })} />
        </>
      ) : null}
    </>
  );
}

function GenderPick({ value, onChange }: { value?: Gender; onChange: (g: Gender) => void }) {
  return (
    <Section title={ar.auth.gender}>
      <Row wrap>
        <Chip label={ar.auth.male} selected={value === "male"} onPress={() => onChange("male")} />
        <Chip label={ar.auth.female} selected={value === "female"} onPress={() => onChange("female")} />
      </Row>
    </Section>
  );
}

function AreaPick({ value, onChange }: { value?: string; onChange: (id: string) => void }) {
  const areas = useQuery("areas", (r) => r.catalog.areas());
  return (
    <Section title={ar.auth.area}>
      <Row wrap>{(areas.data ?? []).map((a) => <Chip key={a.id} label={a.name} selected={a.id === value} onPress={() => onChange(a.id)} />)}</Row>
    </Section>
  );
}
