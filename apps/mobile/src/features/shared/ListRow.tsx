import { Pressable, View } from "react-native";
import { colors, Row, space, TAP_MIN, Text } from "@hessa/ui";

/**
 * One row of a settings list ("حسابي"): a place to go, not an action, so it is a row and
 * not a button. `value` shows what is set now (a name, "شغّال") in muted text.
 */
export function ListRow({ label, value, first = false, onPress }: { label: string; value?: string; first?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label} · ${value}` : label} onPress={onPress}
      style={{ minHeight: TAP_MIN + space.md, justifyContent: "center", borderTopWidth: first ? 0 : 1, borderColor: colors.line }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="label">{label}</Text>
        <Row>
          {value ? <Text color={colors.muted}>{value}</Text> : null}
          {/* In RTL "forward" points left; bidi mirroring turns this › into ‹ on screen. */}
          <View accessibilityElementsHidden importantForAccessibility="no"><Text color={colors.muted}>›</Text></View>
        </Row>
      </Row>
    </Pressable>
  );
}

/** The quiet link at the end of a settings list, such as "اطلع من الحساب". */
export function QuietLink({ label, color = colors.muted, onPress }: { label: string; color?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: TAP_MIN, alignItems: "center", justifyContent: "center" }}>
      <Text variant="label" color={color}>{label}</Text>
    </Pressable>
  );
}
