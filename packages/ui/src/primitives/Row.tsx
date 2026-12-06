import { View, type ViewProps } from "react-native";
import { space } from "../theme";

/** Horizontal stack. In RTL the first child sits on the right, as React Native flips "row". */
export function Row({ gap = space.sm, wrap = false, style, ...rest }: ViewProps & { gap?: number; wrap?: boolean }) {
  return <View {...rest} style={[{ flexDirection: "row", alignItems: "center", gap, flexWrap: wrap ? "wrap" : "nowrap" }, style]} />;
}
