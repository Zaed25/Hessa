import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { Banner, colors, space, Text } from "@hessa/ui";
import type { QueryState } from "../../data/provider";
import { ar } from "../../i18n/ar";

/** Loading and error states for any query, so no screen forgets them. */
export function QueryGate<T>({ query, children }: { query: QueryState<T>; children: (data: T) => ReactNode }) {
  if (query.error) return <Banner tone="danger" text={ar.common.loadError} />;
  if (query.loading || query.data === undefined) {
    return (
      <View style={{ paddingVertical: space.xxl, alignItems: "center", gap: space.sm }}>
        <ActivityIndicator color={colors.brand700} />
        <Text variant="caption" color={colors.muted}>{ar.common.loading}</Text>
      </View>
    );
  }
  return <>{children(query.data)}</>;
}
