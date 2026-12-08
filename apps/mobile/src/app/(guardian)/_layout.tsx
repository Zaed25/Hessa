import { Tabs } from "expo-router";
import { tabScreenOptions } from "../../features/shared/tabScreenOptions";
import { ar } from "../../i18n/ar";

export default function GuardianTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="search" options={{ title: ar.tabs.search }} />
      <Tabs.Screen name="requests" options={{ title: ar.tabs.requests }} />
      <Tabs.Screen name="schedule" options={{ title: ar.tabs.schedule }} />
      <Tabs.Screen name="plans" options={{ title: ar.tabs.plans }} />
      <Tabs.Screen name="children" options={{ title: ar.tabs.children }} />
    </Tabs>
  );
}
