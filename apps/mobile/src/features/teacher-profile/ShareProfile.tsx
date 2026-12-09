import { Share } from "react-native";
import { Button } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { teacherLink } from "../../lib/support";

/** T12's one button: the share sheet, so the teacher picks WhatsApp, SMS or anything else. */
export function ShareProfile({ teacherId }: { teacherId: string }) {
  const message = fill(ar.myProfile.shareMessage, { link: teacherLink(teacherId) });
  return <Button label={ar.myProfile.share} onPress={() => void Share.share({ message })} />;
}
