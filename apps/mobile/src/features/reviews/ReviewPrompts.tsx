import { router } from "expo-router";
import { Button, Card, Row, space, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";

/**
 * "صار في حصتين مع لمى. شو رأيك؟" on the family's home (round 5c). A quiet card with a link,
 * so it never takes the page's main action; it leaves once the rating is sent.
 */
export function ReviewPrompts() {
  const { session } = useDemo();
  const pending = useQuery(`reviews-pending:${session?.userId ?? ""}`, (r) => r.reviews.pending());
  return (
    <>
      {(pending.data ?? []).map((p) => (
        <Card key={p.teacherId}>
          <Row gap={space.sm} style={{ justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ flex: 1 }}>{fill(ar.reviews.prompt, { teacher: p.teacherName })}</Text>
            <Button compact kind="ghost" label={ar.reviews.rate} accessibilityLabel={fill(ar.reviews.rateLabel, { teacher: p.teacherName })}
              onPress={() => router.push({ pathname: "/rate/[teacherId]", params: { teacherId: p.teacherId } })} />
          </Row>
        </Card>
      ))}
    </>
  );
}
