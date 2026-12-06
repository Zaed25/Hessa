import { Text as RNText, type TextProps } from "react-native";
import { colors, fonts } from "../theme";

export type TextVariant = "title" | "heading" | "body" | "label" | "caption";

const variants = {
  title: { fontSize: 24, lineHeight: 34, fontFamily: fonts.bold },
  heading: { fontSize: 18, lineHeight: 28, fontFamily: fonts.bold },
  body: { fontSize: 16, lineHeight: 26, fontFamily: fonts.regular },
  label: { fontSize: 14, lineHeight: 22, fontFamily: fonts.bold },
  caption: { fontSize: 13, lineHeight: 20, fontFamily: fonts.regular },
} as const;

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
}

export function Text({ variant = "body", color = colors.ink, style, ...rest }: AppTextProps) {
  return <RNText {...rest} style={[variants[variant], { color }, style]} />;
}
