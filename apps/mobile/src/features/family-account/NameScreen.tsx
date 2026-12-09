import { router } from "expo-router";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Text } from "@hessa/ui";
import type { MyAccount } from "../../data/repositories";
import { ar, errorText } from "../../i18n/ar";
import { inputStyle } from "../shared/inputStyle";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../shared/useSave";
import { useMyAccount } from "./useMyAccount";

/** Edit the account's name; the same rule as sign-up (round 5a). */
export function NameScreen() {
  const me = useMyAccount();
  return <QueryGate query={me}>{(account) => (account ? <NameForm account={account} /> : null)}</QueryGate>;
}

function NameForm({ account }: { account: MyAccount }) {
  const [name, setName] = useState(account.name);
  const { save, error, busy } = useSave();
  const submit = async () => {
    if (await save((r) => r.account.rename(name))) router.back();
  };
  return (
    <Screen footer={<Button label={ar.account.saveName} loading={busy} disabled={!name.trim()} onPress={submit} />}>
      <Text variant="label" nativeID="account-name">{ar.account.nameLabel}</Text>
      <TextInput accessibilityLabelledBy="account-name" accessibilityLabel={ar.account.nameLabel} value={name} onChangeText={setName} style={inputStyle} autoFocus />
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
    </Screen>
  );
}
