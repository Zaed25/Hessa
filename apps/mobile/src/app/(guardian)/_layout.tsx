import { Tabs } from "expo-router";
import { useDemo } from "../../data/provider";
import { tabScreenOptions } from "../../features/shared/tabScreenOptions";
import { ar } from "../../i18n/ar";

/**
 * "ولادي" is a guardian's home (PRD §19.4); finding a new teacher is a tab, not the front door.
 * A student with their own account (PRD §20) gets the same tabs without "ولادي".
 */
export default function GuardianTabs() {
  const { session } = useDemo();
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="children" options={{ title: ar.tabs.children, href: session.role === "student" ? null : undefined }} />
      <Tabs.Screen name="schedule" options={{ title: ar.tabs.schedule }} />
      <Tabs.Screen name="requests" options={{ title: ar.tabs.requests }} />
      <Tabs.Screen name="plans" options={{ title: ar.tabs.plans }} />
      <Tabs.Screen name="search" options={{ title: ar.tabs.search, tabBarLabel: ar.tabs.searchShort }} />
      <Tabs.Screen name="my-account" options={{ title: ar.offerings.accountTab }} />
    </Tabs>
  );
}
