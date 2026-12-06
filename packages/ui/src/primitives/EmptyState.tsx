import type { ReactNode } from "react";
import { View } from "react-native";
import { colors, space } from "../theme";
import { Text } from "./Text";

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: "center", gap: space.sm, paddingVertical: space.xxl, paddingHorizontal: space.lg }}>
      <Text variant="heading" style={{ textAlign: "center" }}>{title}</Text>
      {body ? <Text color={colors.muted} style={{ textAlign: "center" }}>{body}</Text> : null}
      {action}
    </View>
  );
}
