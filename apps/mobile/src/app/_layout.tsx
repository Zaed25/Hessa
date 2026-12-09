import { IBMPlexSansArabic_400Regular, IBMPlexSansArabic_700Bold, useFonts } from "@expo-google-fonts/ibm-plex-sans-arabic";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { colors, fonts } from "@hessa/ui";
import { RepositoriesProvider } from "../data/provider";
import { RequireSignIn } from "../features/auth/RequireSignIn";
import { DemoButton } from "../features/shared/DemoButton";
import { ar } from "../i18n/ar";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, failed] = useFonts({ IBMPlexSansArabic_400Regular, IBMPlexSansArabic_700Bold });
  useEffect(() => {
    if (loaded || failed) SplashScreen.hideAsync();
  }, [loaded, failed]);
  useEffect(() => {
    // Native RTL comes from expo-localization's forcesRTL; the web needs it on the document.
    if (Platform.OS !== "web") return;
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
  }, []);
  // A missing font should not block the app: it falls back to the system font.
  if (!loaded && !failed) return null;

  return (
    <RepositoriesProvider>
      <RequireSignIn>
        <View style={{ flex: 1, backgroundColor: colors.canvas }}>
          <Stack
            screenOptions={{
              headerTitleStyle: { fontFamily: fonts.bold },
              headerBackTitle: ar.common.back,
              headerRight: () => <DemoButton />,
              contentStyle: { backgroundColor: colors.canvas },
            }}
          >
            <Stack.Screen name="(guardian)" options={{ headerShown: false }} />
            <Stack.Screen name="(teacher)" options={{ headerShown: false }} />
            <Stack.Screen name="teacher/[id]" options={{ title: ar.teacher.profileTitle }} />
            <Stack.Screen name="book/[teacherId]" options={{ title: ar.teacher.book }} />
            <Stack.Screen name="plan/new" options={{ title: ar.plans.newOffer }} />
            <Stack.Screen name="ledger/[teacherId]/[studentId]" options={{ title: ar.ledger.title }} />
            <Stack.Screen name="notes/[studentId]" options={{ title: ar.ledger.notes }} />
            <Stack.Screen name="lesson/[id]" options={{ title: ar.lesson.title }} />
            <Stack.Screen name="note/[lessonId]" options={{ title: ar.note.title }} />
            <Stack.Screen name="student/[id]" options={{ title: ar.students.title }} />
            <Stack.Screen name="student/new" options={{ title: ar.invite.add }} />
            <Stack.Screen name="join/[code]" options={{ title: ar.tabs.children }} />
            <Stack.Screen name="rate/[teacherId]" options={{ title: ar.reviews.title }} />
            <Stack.Screen name="income" options={{ title: ar.income.title }} />
            <Stack.Screen name="my-profile" options={{ title: ar.myProfile.title }} />
            <Stack.Screen name="tier" options={{ title: ar.myProfile.tierTitle }} />
            <Stack.Screen name="notices" options={{ title: ar.notices.title }} />
            <Stack.Screen name="account/name" options={{ title: ar.account.name }} />
            <Stack.Screen name="account/notices" options={{ title: ar.account.notices }} />
            <Stack.Screen name="account/delete" options={{ title: ar.account.delete }} />
            <Stack.Screen name="my-guardian" options={{ title: ar.student.myGuardian }} />
            <Stack.Screen name="child/new" options={{ title: ar.child.addTitle }} />
            <Stack.Screen name="child/[id]" options={{ title: ar.child.edit }} />
            <Stack.Screen name="offerings/index" options={{ title: ar.offerings.title }} />
            <Stack.Screen name="offerings/new" options={{ title: ar.offerings.add }} />
            <Stack.Screen name="offerings/[id]" options={{ title: ar.offerings.edit }} />
            <Stack.Screen name="hours" options={{ title: ar.hours.title }} />
            <Stack.Screen name="setup" options={{ title: ar.setup.title }} />
            <Stack.Screen name="welcome" options={{ title: ar.auth.title }} />
            <Stack.Screen name="demo" options={{ presentation: "modal", title: ar.demo.title, headerRight: () => null }} />
          </Stack>
        </View>
      </RequireSignIn>
    </RepositoriesProvider>
  );
}
