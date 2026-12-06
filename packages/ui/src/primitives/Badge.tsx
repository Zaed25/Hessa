import { View } from "react-native";
import { radius, space, toneColors, type Tone } from "../theme";
import { Text } from "./Text";

export function Badge({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const { fg, bg } = toneColors[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2, alignSelf: "flex-start" }}>
      <Text variant="caption" color={fg}>{label}</Text>
    </View>
  );
}
