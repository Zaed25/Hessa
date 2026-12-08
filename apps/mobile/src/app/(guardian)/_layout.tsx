import { Tabs } from "expo-router";
import { SignedIn } from "../../features/shared/SignedIn";
import { tabScreenOptions } from "../../features/shared/tabScreenOptions";
import { ar } from "../../i18n/ar";

/** "ولادي" is home (PRD §19.4); finding a new teacher is a tab, not the front door. */
export default function GuardianTabs() {
  return (
    <SignedIn role="guardian">
      <Tabs screenOptions={tabScreenOptions}>
        <Tabs.Screen name="children" options={{ title: ar.tabs.children }} />
        <Tabs.Screen name="schedule" options={{ title: ar.tabs.schedule }} />
        <Tabs.Screen name="requests" options={{ title: ar.tabs.requests }} />
        <Tabs.Screen name="plans" options={{ title: ar.tabs.plans }} />
        <Tabs.Screen name="search" options={{ title: ar.tabs.search }} />
      </Tabs>
    </SignedIn>
  );
}
