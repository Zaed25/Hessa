import { router } from "expo-router";
import { Pressable } from "react-native";
import { colors, radius, space, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";

/**
 * Mockup-only shortcut to the demo panel, shown in the header.
 * Kept quiet (outline, muted text) so it never competes with the page's own main action.
 */
export function DemoButton() {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/demo")}
      style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: space.md, marginHorizontal: space.sm, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line }}
    >
      <Text variant="caption" color={colors.muted}>{ar.demo.open}</Text>
    </Pressable>
  );
}
