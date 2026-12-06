import { ActivityIndicator, Pressable, type PressableProps } from "react-native";
import { colors, radius, space, TAP_MIN } from "../theme";
import { Text } from "./Text";

export type ButtonKind = "primary" | "secondary" | "ghost" | "danger";

const kinds: Record<ButtonKind, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.brand700, fg: colors.onBrand, border: colors.brand700 },
  secondary: { bg: colors.surface, fg: colors.brand800, border: colors.brand100 },
  ghost: { bg: "transparent", fg: colors.brand800, border: "transparent" },
  danger: { bg: colors.surface, fg: colors.danger, border: colors.dangerSoft },
};

export interface ButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  kind?: ButtonKind;
  loading?: boolean;
  compact?: boolean;
}

export function Button({ label, kind = "primary", loading = false, compact = false, disabled, style, ...rest }: ButtonProps) {
  const palette = kinds[kind];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      style={(state) => [
        {
          minHeight: TAP_MIN,
          paddingHorizontal: compact ? space.md : space.lg,
          borderRadius: radius.control,
          borderWidth: 1,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          alignItems: "center",
          justifyContent: "center",
          opacity: inactive ? 0.5 : state.pressed ? 0.85 : 1,
        },
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      {loading ? <ActivityIndicator color={palette.fg} /> : <Text variant="label" color={palette.fg}>{label}</Text>}
    </Pressable>
  );
}
