import { View, type ViewProps } from "react-native";
import { colors, radius, shadow, space } from "../theme";

export function Card({ style, ...rest }: ViewProps) {
  return (
    <View
      {...rest}
      style={[{ backgroundColor: colors.surface, borderRadius: radius.card, padding: space.lg, gap: space.sm }, shadow.card, style]}
    />
  );
}
