import { telUri } from "@hessa/domain";
import { Linking } from "react-native";
import { Button } from "@hessa/ui";

/** Opens the phone app on a number. Only rendered once phones are shared (PRD §19.6). */
export function CallButton({ phone, label }: { phone: string; label: string }) {
  return <Button kind="secondary" label={label} accessibilityHint={phone} onPress={() => void Linking.openURL(telUri(phone))} />;
}
