import { router } from "expo-router";
import { Button, Card, colors, Row, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatDate, formatNumber } from "../../lib/format";
import { toLocal } from "@hessa/domain";
import { Section } from "../shared/Section";

/** On a teacher's profile: what families wrote (no names), and a quiet link to rate if allowed.
 * `readOnly` for the teacher's own preview, which offers no actions. */
export function TeacherReviews({ teacherId, readOnly = false }: { teacherId: string; readOnly?: boolean }) {
  const data = useQuery(`reviews:${teacherId}`, async (r) => ({
    list: await r.reviews.forTeacher(teacherId),
    can: await r.reviews.canReview(teacherId),
    mine: await r.reviews.mine(teacherId),
  }));
  if (!data.data) return null;
  const { list, mine } = data.data;
  const can = data.data.can && !readOnly;
  if (list.length === 0 && !can) return null;
  return (
    <Section title={ar.reviews.section}>
      {list.length === 0 ? <Text color={colors.muted}>{ar.reviews.none}</Text> : list.map((r) => (
        <Card key={r.id}>
          <Row style={{ justifyContent: "space-between" }}>
            <Text color={colors.warning} accessibilityLabel={fill(ar.reviews.star, { count: formatNumber(r.stars) })}>{"★".repeat(r.stars)}</Text>
            <Text variant="caption" color={colors.muted}>{formatDate(toLocal(r.at).date)}</Text>
          </Row>
          <Text>{r.comment}</Text>
        </Card>
      ))}
      {can ? (
        <Button compact kind="ghost" label={mine ? ar.reviews.edit : ar.reviews.rate}
          onPress={() => router.push({ pathname: "/rate/[teacherId]", params: { teacherId } })} />
      ) : null}
    </Section>
  );
}
