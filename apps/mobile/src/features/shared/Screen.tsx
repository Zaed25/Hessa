import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { colors, space } from "@hessa/ui";

/** Page scaffold: canvas background, 16px gutter, and a readable column on wide screens. */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, width: "100%", maxWidth: 640, alignSelf: "center" }}>
        {children}
      </ScrollView>
      {footer ? (
        <View style={{ padding: space.lg, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }}>
          <View style={{ width: "100%", maxWidth: 640, alignSelf: "center" }}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}
