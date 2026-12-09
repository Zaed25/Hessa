import { router, type Href } from "expo-router";
import { Pressable, View } from "react-native";
import { Card, colors, Row, space, TAP_MIN, Text } from "@hessa/ui";
import { useRepos } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { Screen } from "../shared/Screen";

const LINKS: { label: string; href: Href }[] = [
  { label: ar.offerings.title, href: "/offerings" },
  { label: ar.hours.title, href: "/hours" },
  { label: ar.offerings.profile, href: "/setup" },
];

/**
 * "حسابي": where a teacher manages what they offer and when.
 * A settings list, not a stack of buttons: nothing here is the page's main action,
 * and signing out sits apart, quiet, at the end.
 */
export function AccountScreen() {
  const repos = useRepos();
  const signOut = () => {
    repos.auth.signOut();
    router.replace("/welcome");
  };
  return (
    <Screen>
      <Card style={{ paddingVertical: 0, gap: 0 }}>
        {LINKS.map((l, i) => <ListRow key={l.label} label={l.label} first={i === 0} onPress={() => router.push(l.href)} />)}
      </Card>
      <Pressable accessibilityRole="button" onPress={signOut} style={{ minHeight: TAP_MIN, alignItems: "center", justifyContent: "center" }}>
        <Text variant="label" color={colors.muted}>{ar.auth.signOut}</Text>
      </Pressable>
    </Screen>
  );
}

function ListRow({ label, first, onPress }: { label: string; first: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ minHeight: TAP_MIN + space.md, justifyContent: "center", borderTopWidth: first ? 0 : 1, borderColor: colors.line }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="label">{label}</Text>
        {/* In RTL "forward" points left; bidi mirroring turns this › into ‹ on screen. */}
        <View accessibilityElementsHidden importantForAccessibility="no"><Text color={colors.muted}>›</Text></View>
      </Row>
    </Pressable>
  );
}
