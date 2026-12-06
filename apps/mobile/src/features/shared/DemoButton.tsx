import { router } from "expo-router";
import { Pressable } from "react-native";
import { colors, radius, space, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";

/** Mockup-only shortcut to the demo panel, shown in the header. */
export function DemoButton() {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/demo")}
      style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: space.md, marginHorizontal: space.sm, borderRadius: radius.pill, backgroundColor: colors.warningSoft }}
    >
      <Text variant="caption" color={colors.warning}>{ar.demo.open}</Text>
    </Pressable>
  );
}
