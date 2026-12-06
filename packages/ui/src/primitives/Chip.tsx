import { Pressable } from "react-native";
import { colors, radius, space, TAP_MIN } from "../theme";
import { Text } from "./Text";

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

/** A selectable option: times, children, subjects. */
export function Chip({ label, selected = false, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        minHeight: TAP_MIN,
        paddingHorizontal: space.lg,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: selected ? colors.brand700 : colors.line,
        backgroundColor: selected ? colors.brand700 : colors.surface,
        justifyContent: "center",
      }}
    >
      <Text variant="label" color={selected ? colors.onBrand : colors.ink}>{label}</Text>
    </Pressable>
  );
}
