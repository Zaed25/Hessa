import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Card, colors, EmptyState, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import type { StudentAccount } from "../../data/repositories";
import { ar, errorText } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { inputStyle } from "../shared/inputStyle";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../shared/useSave";

export const useStudentAccount = () => useQuery("student-me", (r) => r.students.me());

/** PRD §20: the student links a guardian by number; once confirmed, the guardian sees everything. */
export function MyGuardianScreen() {
  const me = useStudentAccount();
  return (
    <Screen>
      <Text variant="title">{ar.student.myGuardian}</Text>
      <QueryGate query={me}>{(account) => (account ? <GuardianLink account={account} /> : <EmptyState title={ar.common.loadError} />)}</QueryGate>
    </Screen>
  );
}

function GuardianLink({ account }: { account: StudentAccount }) {
  const [changing, setChanging] = useState(false);
  if (account.guardian) return <Banner tone="success" text={fill(ar.student.linked, { name: account.guardian.name })} />;
  if (account.waiting && !changing) {
    const text = account.ageBand === "adult" ? ar.student.waitingAdult : ar.student.waiting;
    return (
      <Card>
        <Text>{fill(text, { phone: account.waiting.guardianPhone })}</Text>
        <Button compact kind="ghost" label={ar.student.changeNumber} onPress={() => setChanging(true)} />
      </Card>
    );
  }
  return <LinkForm account={account} onSent={() => setChanging(false)} />;
}

function LinkForm({ account, onSent }: { account: StudentAccount; onSent: () => void }) {
  const [phone, setPhone] = useState("");
  const { save, error, busy } = useSave();
  const note = account.ageBand === "adult" ? ar.student.adultNote : account.policy.guardianLink === "optional" ? ar.student.optionalNote : ar.student.linkRequired;
  const send = () => void save(async (r) => {
    const result = await r.students.requestGuardian({ guardianPhone: phone });
    if (result.ok) onSent();
    return result;
  });
  return (
    <Card>
      <Text variant="heading">{ar.student.linkTitle}</Text>
      <Text color={colors.muted}>{ar.student.linkBody}</Text>
      <Text variant="caption" color={colors.muted}>{note}</Text>
      <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" accessibilityLabel={ar.student.guardianPhone} placeholder={ar.student.guardianPhone} style={inputStyle} />
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button label={ar.student.send} loading={busy} onPress={send} />
    </Card>
  );
}
