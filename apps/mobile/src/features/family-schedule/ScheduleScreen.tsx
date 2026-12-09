import { addDays, toLocal } from "@hessa/domain";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { Card, childColors, colors, EmptyState, radius, Row, space, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { formatDayLabel, formatTime } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { LinkGuardianBanner } from "../student-account/LinkGuardianBanner";
import { DayOffNotices } from "./DayOffNotices";
import { UnpaidLessons } from "./UnpaidLessons";
import { ReviewPrompts } from "../reviews/ReviewPrompts";

const DAYS_AHEAD = 7;

function useFamilyWeek(guardianId: string) {
  return useQuery(`family-week:${guardianId}`, async (repos) => {
    const [children, teachers, offerings, subjects] = await Promise.all([
      repos.students.mine(),
      repos.teachers.list(),
      repos.teachers.offerings(),
      repos.catalog.subjects(),
    ]);
    const lessons = (await Promise.all(children.map((c) => repos.lessons.byStudent(c.id)))).flat();
    const sorted = [...lessons].sort((a, b) => a.start - b.start);
    return { children, teachers, offerings, subjects, lessons: sorted.filter((l) => l.status === "scheduled"), dayOff: sorted.filter((l) => l.holiday) };
  });
}

/** G8: the coming week for all children, one colour per child. */
export function ScheduleScreen() {
  const { session, now } = useDemo();
  const data = useFamilyWeek(session.userId);
  const today = toLocal(now).date;
  const lastDay = addDays(today, DAYS_AHEAD - 1);
  return (
    <Screen>
      <LinkGuardianBanner />
      <UnpaidLessons userId={session.userId} />
      {/* A student has no ولادي, so their rating prompt lives here. */}
      {session.role === "student" ? <ReviewPrompts /> : null}
      <QueryGate query={data}>
        {({ children, teachers, offerings, subjects, lessons, dayOff }) => {
          const notices = <DayOffNotices key="day-off" lessons={dayOff.filter((l) => l.start > now)} names={{ children, teachers }} />;
          const week = lessons.filter((l) => l.end > now && toLocal(l.start).date <= lastDay);
          if (week.length === 0) return <>{notices}<EmptyState title={ar.schedule.empty} /></>;
          const days = [...new Set(week.map((l) => toLocal(l.start).date))];
          const colorOf = (studentId: string) => childColors[children.findIndex((c) => c.id === studentId) % childColors.length]!;
          return [notices, ...days.map((day) => (
            <Section key={day} title={formatDayLabel(Date.parse(`${day}T12:00:00Z`), now)}>
              {week.filter((l) => toLocal(l.start).date === day).map((l) => (
                <Pressable key={l.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: l.id } })}>
                <Card style={{ borderStartWidth: 6, borderStartColor: colorOf(l.studentId) }}>
                  <Row style={{ justifyContent: "space-between" }}>
                    <Text variant="heading">{`${formatTime(l.start)} – ${formatTime(l.end)}`}</Text>
                    <View style={{ backgroundColor: colorOf(l.studentId), borderRadius: radius.pill, paddingHorizontal: space.sm }}>
                      <Text variant="caption" color={colors.onBrand}>{children.find((c) => c.id === l.studentId)?.name ?? ""}</Text>
                    </View>
                  </Row>
                  <Text variant="label">{`${nameOf(subjects, offerings.find((o) => o.id === l.offeringId)?.subjectId ?? "")} · ${teachers.find((t) => t.id === l.teacherId)?.name ?? ""}`}</Text>
                  <Text variant="caption" color={colors.muted}>{ar.modes[l.mode]}</Text>
                </Card>
                </Pressable>
              ))}
            </Section>
          ))];
        }}
      </QueryGate>
    </Screen>
  );
}
