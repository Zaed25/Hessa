import { colors, fonts, Row } from "@hessa/ui";
import { NoticeBell } from "../notices/NoticeBell";
import { DemoButton } from "./DemoButton";

/** Text-only tabs: no icon font to download on slow networks. */
export const tabScreenOptions = {
  headerTitleStyle: { fontFamily: fonts.bold },
  // الأخبار sits on every main page (round 5b), next to the mockup-only demo button.
  headerRight: () => (
    <Row gap={0}>
      <NoticeBell />
      <DemoButton />
    </Row>
  ),
  tabBarActiveTintColor: colors.brand800,
  tabBarInactiveTintColor: colors.muted,
  tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 14 },
  tabBarIconStyle: { display: "none" as const },
  tabBarStyle: { minHeight: 56 },
};
