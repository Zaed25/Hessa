import type { AccountRole } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Button, Chip, Row, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { Section } from "../shared/Section";
import { inputStyle } from "../shared/inputStyle";
import type { SignIn } from "./useSignIn";

type Gender = "male" | "female";

/** A new number: who they are, a name, and (families) an area or (teachers) أستاذ/آنسة. */
export function SignUp({ flow }: { flow: SignIn }) {
  const [role, setRole] = useState<AccountRole>();
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>();
  const [areaId, setAreaId] = useState<string>();
  const areas = useQuery("areas", (r) => r.catalog.areas());
  const places = areas.data ?? [];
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
          {role === "teacher" ? (
            <Section title={ar.auth.gender}>
              <Row wrap>
                <Chip label={ar.auth.male} selected={gender === "male"} onPress={() => setGender("male")} />
                <Chip label={ar.auth.female} selected={gender === "female"} onPress={() => setGender("female")} />
              </Row>
            </Section>
          ) : (
            <Section title={ar.auth.area}>
              <Row wrap>{places.map((a) => <Chip key={a.id} label={a.name} selected={a.id === areaId} onPress={() => setAreaId(a.id)} />)}</Row>
            </Section>
          )}
          <Button label={ar.auth.start} loading={flow.busy} onPress={() => flow.signUp({ role, name, gender, areaId })} />
        </>
      ) : null}
    </>
  );
}
