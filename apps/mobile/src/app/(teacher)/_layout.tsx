import { Tabs } from "expo-router";
import { SignedIn } from "../../features/shared/SignedIn";
import { tabScreenOptions } from "../../features/shared/tabScreenOptions";
import { ar } from "../../i18n/ar";

export default function TeacherTabs() {
  return (
    <SignedIn role="teacher">
      <Tabs screenOptions={tabScreenOptions}>
        <Tabs.Screen name="day" options={{ title: ar.tabs.day }} />
        <Tabs.Screen name="inbox" options={{ title: ar.tabs.inbox }} />
        <Tabs.Screen name="plans" options={{ title: ar.tabs.plans }} />
        <Tabs.Screen name="students" options={{ title: ar.tabs.students }} />
      </Tabs>
    </SignedIn>
  );
}
