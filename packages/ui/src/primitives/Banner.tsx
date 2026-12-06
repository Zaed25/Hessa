import { View } from "react-native";
import { radius, space, toneColors, type Tone } from "../theme";
import { Text } from "./Text";

export function Banner({ text, tone = "brand" }: { text: string; tone?: Tone }) {
  const { fg, bg } = toneColors[tone];
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: bg, borderRadius: radius.control, padding: space.md }}>
      <Text variant="label" color={fg}>{text}</Text>
    </View>
  );
}
