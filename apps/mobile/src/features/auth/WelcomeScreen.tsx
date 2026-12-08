import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Card, Chip, colors, Text } from "@hessa/ui";
import { ar, errorText } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { inputStyle } from "../shared/inputStyle";
import { SignUp } from "./SignUp";

const ROLE_LABEL = { teacher: ar.auth.asTeacher, guardian: ar.auth.asGuardian, student: ar.auth.asStudent } as const;
import { useSignIn, type SignIn } from "./useSignIn";

/** G1: one door for everyone. A known number goes home; a new one says who they are. */
export function WelcomeScreen({ next }: { next?: string }) {
  const flow = useSignIn(next);
  return (
    <Screen>
      <Text variant="title">{ar.auth.welcome}</Text>
      <Text color={colors.muted}>{ar.auth.welcomeBody}</Text>
      <Card>
        {flow.step === "phone" ? <PhoneStep flow={flow} /> : null}
        {flow.step === "code" ? <CodeStep flow={flow} /> : null}
        {flow.step === "choose" ? <Choose flow={flow} /> : null}
        {flow.step === "new" ? <SignUp flow={flow} /> : null}
        {flow.error ? <Banner tone="danger" text={errorText(flow.error)} /> : null}
      </Card>
    </Screen>
  );
}

function PhoneStep({ flow }: { flow: SignIn }) {
  const [phone, setPhone] = useState("");
  return (
    <Section title={ar.auth.phone}>
      <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" accessibilityLabel={ar.auth.phone} style={inputStyle} />
      <Text variant="caption" color={colors.muted}>{ar.auth.phoneHint}</Text>
      <Button label={ar.auth.sendCode} loading={flow.busy} onPress={() => flow.sendCode(phone)} />
    </Section>
  );
}

function CodeStep({ flow }: { flow: SignIn }) {
  const [code, setCode] = useState("");
  return (
    <Section title={ar.auth.code}>
      <Text>{fill(ar.auth.codeHint, { phone: flow.phone })}</Text>
      <TextInput value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} accessibilityLabel={ar.auth.code} style={inputStyle} />
      <Banner tone="warning" text={ar.auth.codeDemo} />
      <Button label={ar.auth.verify} loading={flow.busy} onPress={() => flow.verify(code)} />
      <Button kind="ghost" label={ar.auth.changePhone} onPress={flow.back} />
    </Section>
  );
}

function Choose({ flow }: { flow: SignIn }) {
  return (
    <Section title={ar.auth.choose}>
      {flow.accounts.map((a) => (
        <Chip key={a.id} label={fill(ROLE_LABEL[a.role], { name: a.name })} onPress={() => flow.choose(a.id)} />
      ))}
    </Section>
  );
}
