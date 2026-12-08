import { Share } from "react-native";
import { Button } from "@hessa/ui";
import type { Invite } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";

/*
 * The app's own link scheme for now. Before release this becomes a web address that opens
 * the app when installed and the store page when not (needs the server and a domain).
 */
const LINK_BASE = "hessa://join/";

export const inviteLink = (code: string) => `${LINK_BASE}${code}`;

/** Opens Android's share sheet: the teacher picks SMS, WhatsApp or anything else (PRD §19.6). */
export function ShareLink({ invite, teacherName, childName, label = ar.invite.share }: { invite: Invite; teacherName: string; childName: string; label?: string }) {
  const message = fill(ar.invite.message, { teacher: teacherName, child: childName, link: inviteLink(invite.code) });
  return <Button label={label} onPress={() => void Share.share({ message })} />;
}
