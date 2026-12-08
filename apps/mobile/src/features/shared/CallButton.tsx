import { telUri } from "@hessa/domain";
import { Linking } from "react-native";
import { Button } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";

/**
 * "اتصل بسامر" / "اتصل بأهل ليان": opens the phone app. Named, so it reads right for a
 * teacher of any gender. Only rendered once phones are shared (PRD §19.6).
 */
export function CallButton({ phone, name, guardianOf = false }: { phone: string; name: string; guardianOf?: boolean }) {
  const label = fill(guardianOf ? ar.contact.callGuardian : ar.contact.call, { name });
  return <Button kind="secondary" label={label} accessibilityLabel={label} onPress={() => void Linking.openURL(telUri(phone))} />;
}
