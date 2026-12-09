import { router } from "expo-router";
import { useState } from "react";
import { Pressable, TextInput } from "react-native";
import { Banner, Button, colors, Row, TAP_MIN, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import type { PublicReview } from "../../data/repositories";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { inputStyle } from "../shared/inputStyle";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../shared/useSave";

/** G14 (round 5c): stars and a comment; the one button sends it. Opening it again edits it. */
export function RateScreen({ teacherId }: { teacherId: string }) {
  const data = useQuery(`rate:${teacherId}`, async (r) => ({
    mine: await r.reviews.mine(teacherId),
    teacher: (await r.teachers.list()).find((t) => t.id === teacherId),
  }));
  return <QueryGate query={data}>{({ mine, teacher }) => <RateForm teacherId={teacherId} teacherName={teacher?.name ?? ""} mine={mine} />}</QueryGate>;
}

function RateForm({ teacherId, teacherName, mine }: { teacherId: string; teacherName: string; mine?: PublicReview }) {
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [comment, setComment] = useState(mine?.comment ?? "");
  const { save, error, busy } = useSave();
  const submit = async () => {
    if (await save((r) => r.reviews.save({ teacherId, stars, comment }))) router.back();
  };
  return (
    <Screen footer={<Button label={ar.reviews.send} loading={busy} disabled={stars === 0} onPress={submit} />}>
      <Text variant="heading">{teacherName}</Text>
      <Text variant="label">{ar.reviews.starsLabel}</Text>
      <Stars value={stars} onChange={setStars} />
      <Text variant="label" nativeID="review-comment">{ar.reviews.commentLabel}</Text>
      <TextInput accessibilityLabelledBy="review-comment" accessibilityLabel={ar.reviews.commentLabel} value={comment} onChangeText={setComment}
        multiline style={[inputStyle, { minHeight: 96, textAlignVertical: "top" }]} />
      <Text variant="caption" color={colors.muted}>{ar.reviews.commentHint}</Text>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
    </Screen>
  );
}

function Stars({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <Row gap={0} accessibilityRole="radiogroup">
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} accessibilityRole="radio" accessibilityState={{ checked: value === n }} accessibilityLabel={fill(ar.reviews.star, { count: formatNumber(n) })}
          onPress={() => onChange(n)} style={{ minWidth: TAP_MIN, minHeight: TAP_MIN, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 32, lineHeight: 40 }} color={n <= value ? colors.warning : colors.line}>★</Text>
        </Pressable>
      ))}
    </Row>
  );
}
