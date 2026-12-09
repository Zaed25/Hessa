import { NOTICE_KINDS, toggleNotice, type NoticeKind } from "@hessa/domain";
import { Switch, View } from "react-native";
import { Banner, Card, colors, Row, space, TAP_MIN, Text } from "@hessa/ui";
import type { MyAccount } from "../../data/repositories";
import { ar, errorText } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../shared/useSave";
import { useMyAccount } from "./useMyAccount";

/**
 * Which notices also reach the phone (round 5a). Each switch saves at once: no save button,
 * so the page has nothing competing with the switches themselves.
 */
export function NoticesScreen() {
  const me = useMyAccount();
  return (
    <Screen>
      <Text color={colors.muted}>{ar.account.noticesHint}</Text>
      <QueryGate query={me}>{(account) => (account ? <Switches account={account} /> : null)}</QueryGate>
    </Screen>
  );
}

function Switches({ account }: { account: MyAccount }) {
  const { save, error } = useSave();
  const flip = (kind: NoticeKind) => {
    void save((r) => r.account.setPrefs(toggleNotice(account.prefs, kind)));
  };
  return (
    <>
    {error ? <Banner tone="danger" text={errorText(error)} /> : null}
    <Card style={{ paddingVertical: 0, gap: 0 }}>
      {NOTICE_KINDS.map((kind, i) => (
        <Row key={kind} style={{ minHeight: TAP_MIN + space.md, justifyContent: "space-between", borderTopWidth: i === 0 ? 0 : 1, borderColor: colors.line }}>
          <Text variant="label">{ar.account.noticeKinds[kind]}</Text>
          {/* react-native-web draws the thumb outside the track under RTL; the switch itself reads the same either way. */}
          <View style={{ direction: "ltr" }}>
          <Switch accessibilityLabel={ar.account.noticeKinds[kind]} value={account.prefs[kind]} onValueChange={() => flip(kind)}
            trackColor={{ true: colors.brand700, false: colors.line }} thumbColor={colors.surface}
            // react-native-web paints the "on" thumb teal unless told otherwise.
            {...({ activeThumbColor: colors.surface } as object)} />
          </View>
        </Row>
      ))}
    </Card>
    </>
  );
}
