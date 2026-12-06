import { Pressable, View } from "react-native";
import { Avatar, Badge, Card, colors, Row, space, Text } from "@hessa/ui";
import type { Named } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDayLabel, formatMoney, formatTime } from "../../lib/format";
import { placeLabel, ratingLabel, verifiedLabel } from "../shared/teacherLabels";
import type { SearchResult } from "./useTeacherSearch";

interface Props {
  result: SearchResult;
  subjectName: string;
  areas: Named[] | undefined;
  now: number;
  onPress: () => void;
}

export function TeacherCard({ result, subjectName, areas, now, onPress }: Props) {
  const { teacher, offering, firstFreeSlot } = result;
  const verified = teacher.verifiedIdentity || teacher.verifiedDegree;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={teacher.name} onPress={onPress}>
      <Card>
        <Row gap={space.md} style={{ alignItems: "flex-start" }}>
          <Avatar name={teacher.name} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="heading">{teacher.name}</Text>
            <Text variant="caption" color={colors.muted}>{`${subjectName} · ${ratingLabel(teacher)}`}</Text>
          </View>
          <Text variant="label" color={colors.brand800}>{fill(ar.common.perLesson, { price: formatMoney(offering.price) })}</Text>
        </Row>
        <Row wrap>
          <Badge tone={verified ? "success" : "neutral"} label={verifiedLabel(teacher)} />
          {result.isFull ? <Badge tone="warning" label={ar.search.full} /> : null}
        </Row>
        <Text variant="caption" color={colors.muted}>
          {result.modes.map((mode) => placeLabel({ mode, teacher, areas })).join(" · ")}
        </Text>
        <Text variant="label" color={firstFreeSlot ? colors.success : colors.muted}>
          {firstFreeSlot
            ? fill(ar.search.firstFree, { time: `${formatDayLabel(firstFreeSlot, now)} ${formatTime(firstFreeSlot)}` })
            : ar.search.noFreeTime}
        </Text>
      </Card>
    </Pressable>
  );
}
