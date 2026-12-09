import type { Notice } from "@hessa/domain";
import { router, useFocusEffect, type Href } from "expo-router";
import { useCallback } from "react";
import { Pressable, View } from "react-native";
import { Card, colors, EmptyState, Row, space, Text } from "@hessa/ui";
import { useQuery, useRepos } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { noticeText } from "./noticeText";

/**
 * الأخبار (round 5b): newest first, each opens the place it is about. The page has no button
 * of its own; the notices are the content. Leaving the page (or opening a notice) marks
 * everything seen, so what is new keeps its marker while the person reads.
 */
export function NoticesScreen() {
  const repos = useRepos();
  const data = useQuery("notices-page", async (r) => ({ list: await r.notices.mine(), unread: await r.notices.unread() }));
  useFocusEffect(
    useCallback(() => () => {
      void repos.notices.markSeen();
    }, [repos]),
  );
  return (
    <Screen>
      <QueryGate query={data}>
        {({ list, unread }) => list.length === 0
          ? <EmptyState title={ar.notices.empty} body={ar.notices.emptyBody} />
          : list.map((n, i) => <NoticeCard key={n.id} notice={n} isNew={i < unread} />)}
      </QueryGate>
    </Screen>
  );
}

function NoticeCard({ notice, isNew }: { notice: Notice; isNew: boolean }) {
  const text = noticeText(notice);
  if (!text) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={isNew ? `${ar.notices.isNew}: ${text}` : text} onPress={() => router.push(notice.href as Href)}>
      <Card style={isNew ? { borderStartWidth: 4, borderStartColor: colors.brand700 } : undefined}>
        <Text variant={isNew ? "label" : "body"}>{text}</Text>
        <Row style={{ justifyContent: "space-between" }}>
          <Text variant="caption" color={colors.muted}>{formatDateTime(notice.at)}</Text>
          {isNew ? <View style={{ paddingHorizontal: space.sm }}><Text variant="caption" color={colors.brand800}>{ar.notices.isNew}</Text></View> : null}
        </Row>
      </Card>
    </Pressable>
  );
}
