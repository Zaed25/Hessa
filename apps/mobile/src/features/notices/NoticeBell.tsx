import { router } from "expo-router";
import { Pressable } from "react-native";
import { colors, radius, Row, space, TAP_MIN, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";

/**
 * "الأخبار" in the header of every main page (round 5b). Quiet text, with a small count only
 * when something is new, so it never outshouts the page's own main action.
 */
export function NoticeBell() {
  const { session } = useDemo();
  const unread = useQuery(`notices-unread:${session?.userId ?? ""}`, (r) => r.notices.unread());
  if (!session) return null;
  const count = unread.data ?? 0;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={count > 0 ? fill(ar.notices.bellCount, { count: formatNumber(count) }) : ar.notices.bell}
      onPress={() => router.push("/notices")} style={{ minHeight: TAP_MIN, justifyContent: "center", paddingHorizontal: space.sm }}>
      <Row gap={space.xs}>
        <Text variant="label" color={count > 0 ? colors.brand800 : colors.muted}>{ar.notices.bell}</Text>
        {count > 0 ? (
          <Text variant="caption" color={colors.onBrand} style={{ backgroundColor: colors.brand700, borderRadius: radius.pill, minWidth: 20, paddingHorizontal: 6, textAlign: "center", overflow: "hidden" }}>
            {formatNumber(count)}
          </Text>
        ) : null}
      </Row>
    </Pressable>
  );
}
