import { View } from "react-native";
import { colors } from "../theme";
import { Text } from "./Text";

/** Initials instead of photos: lighter on weak networks, and photos are optional (PRD 11). */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  // "الصباغ" gives "ص", not "ا": the article carries no meaning in initials.
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((part) => part.replace(/^ال(?=.)/, "")[0]).join(" ");
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.brand100, alignItems: "center", justifyContent: "center" }}
    >
      <Text variant="label" color={colors.brand800}>{initials}</Text>
    </View>
  );
}
