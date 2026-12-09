import { router } from "expo-router";
import { View } from "react-native";
import { Avatar, Badge, Banner, Button, Card, colors, Row, space, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { Teacher } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDayLabel, formatTime, formatYears } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { ratingLabel, verifiedLabel } from "../shared/teacherLabels";
import { TeacherReviews } from "../reviews/TeacherReviews";
import { OfferingCard } from "./OfferingCard";
import { ShareProfile } from "./ShareProfile";
import { useTeacherProfile } from "./useTeacherProfile";

/** With `preview`, the teacher sees their own profile as families do (T12): share instead of book. */
export function TeacherProfileScreen({ teacherId, childId, preview = false }: { teacherId: string; childId?: string; preview?: boolean }) {
  const profile = useTeacherProfile(teacherId, childId);
  const { now } = useDemo();
  const book = () => router.push({ pathname: "/book/[teacherId]", params: { teacherId, childId: childId ?? "" } });

  return (
    <QueryGate query={profile}>
      {({ teacher, offerings, subjects, grades, firstFreeSlot }) =>
        !teacher ? (
          <Banner tone="danger" text={ar.teacher.notFound} />
        ) : (
          <Screen footer={preview ? <ShareProfile teacherId={teacherId} /> : <Button label={ar.teacher.book} onPress={book} />}>
            {preview ? <Banner tone="neutral" text={ar.myProfile.previewNote} /> : null}
            <Header teacher={teacher} />
            <Text>{teacher.bio}</Text>
            {firstFreeSlot ? (
              <Text variant="label" color={colors.success}>
                {fill(ar.search.firstFree, { time: `${formatDayLabel(firstFreeSlot, now)} ${formatTime(firstFreeSlot)}` })}
              </Text>
            ) : null}
            <Section title={ar.teacher.offerings}>
              {offerings.map((o) => <OfferingCard key={o.id} offering={o} subjects={subjects} grades={grades} />)}
            </Section>
            <Card>
              <Text variant="label">{ar.teacher.policyTitle}</Text>
              <Text>{ar.teacher.policy[teacher.policy]}</Text>
              <Text variant="caption" color={colors.muted}>{ar.teacher.policyEarly}</Text>
            </Card>
            <TeacherReviews teacherId={teacherId} readOnly={preview} />
          </Screen>
        )
      }
    </QueryGate>
  );
}

function Header({ teacher }: { teacher: Teacher }) {
  const verified = teacher.verifiedIdentity || teacher.verifiedDegree;
  return (
    <Row gap={space.lg} style={{ alignItems: "flex-start" }}>
      <Avatar name={teacher.name} size={72} />
      <View style={{ flex: 1, gap: space.xs }}>
        <Text variant="title">{teacher.name}</Text>
        <Text variant="caption" color={colors.muted}>
          {`${ratingLabel(teacher)} · ${fill(ar.teacher.years, { years: formatYears(teacher.yearsExp) })}`}
        </Text>
        <Badge tone={verified ? "success" : "neutral"} label={verifiedLabel(teacher)} />
      </View>
    </Row>
  );
}
