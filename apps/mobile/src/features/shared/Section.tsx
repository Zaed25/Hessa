import type { ReactNode } from "react";
import { View } from "react-native";
import { colors, space, Text } from "@hessa/ui";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.sm }}>
      <Text variant="label" color={colors.muted}>{title}</Text>
      {children}
    </View>
  );
}
