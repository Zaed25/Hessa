import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { Banner, colors, space, Text } from "@hessa/ui";
import type { QueryState } from "../../data/provider";
import { ar } from "../../i18n/ar";

/** Loading and error states for any query, so no screen forgets them. */
export function QueryGate<T>({ query, children }: { query: QueryState<T>; children: (data: T) => ReactNode }) {
  if (query.error) return <Banner tone="danger" text={ar.common.loadError} />;
  if (query.loading) {
    return (
      <View style={{ paddingVertical: space.xxl, alignItems: "center", gap: space.sm }}>
        <ActivityIndicator color={colors.brand700} />
        <Text variant="caption" color={colors.muted}>{ar.common.loading}</Text>
      </View>
    );
  }
  // A query may legitimately resolve to undefined (e.g. not found); the screen decides what to show.
  return <>{children(query.data as T)}</>;
}
