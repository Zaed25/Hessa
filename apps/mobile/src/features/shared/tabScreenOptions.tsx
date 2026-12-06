import { colors, fonts } from "@hessa/ui";
import { DemoButton } from "./DemoButton";

/** Text-only tabs: no icon font to download on slow networks. */
export const tabScreenOptions = {
  headerTitleStyle: { fontFamily: fonts.bold },
  headerRight: () => <DemoButton />,
  tabBarActiveTintColor: colors.brand800,
  tabBarInactiveTintColor: colors.muted,
  tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 14 },
  tabBarIconStyle: { display: "none" as const },
  tabBarStyle: { minHeight: 56 },
};
