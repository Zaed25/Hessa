import { router } from "expo-router";
import { useState } from "react";
import { Linking } from "react-native";
import { Button, Chip, EmptyState, Row, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { TeacherCard } from "./TeacherCard";
import { useCatalog, useGuardianChildren, useTeacherSearch } from "./useTeacherSearch";

// Placeholder support line until the real number is decided.
const SUPPORT_WHATSAPP = "https://wa.me/";

export function SearchScreen() {
  const { session, now } = useDemo();
  const children = useGuardianChildren(session.userId);
  const catalog = useCatalog();
  const [childId, setChildId] = useState<string>();
  const [subjectId, setSubjectId] = useState("math");
  const child = children.data?.find((c) => c.id === childId) ?? children.data?.[0];
  const results = useTeacherSearch(child, subjectId);

  return (
    <Screen>
      <Text variant="title">{ar.search.title}</Text>
      <Section title={ar.search.child}>
        <Row wrap>
          {children.data?.map((c) => (
            <Chip key={c.id} label={`${c.name} · ${nameOf(catalog.data?.grades, c.gradeId)}`} selected={c.id === child?.id} onPress={() => setChildId(c.id)} />
          ))}
        </Row>
      </Section>
      <Section title={ar.search.subject}>
        <Row wrap>
          {catalog.data?.subjects.map((s) => (
            <Chip key={s.id} label={s.name} selected={s.id === subjectId} onPress={() => setSubjectId(s.id)} />
          ))}
        </Row>
      </Section>
      <QueryGate query={results}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState
              title={ar.search.empty}
              body={ar.search.emptyBody}
              action={<Button kind="secondary" label={ar.search.whatsapp} onPress={() => Linking.openURL(SUPPORT_WHATSAPP)} />}
            />
          ) : (
            <>
              <Text variant="label">{list.length === 1 ? ar.search.resultsOne : fill(ar.search.results, { count: formatNumber(list.length) })}</Text>
              {list.map((result) => (
                <TeacherCard
                  key={result.id}
                  result={result}
                  now={now}
                  subjectName={nameOf(catalog.data?.subjects, subjectId)}
                  areas={catalog.data?.areas}
                  onPress={() => router.push({ pathname: "/teacher/[id]", params: { id: result.teacher.id, childId: child?.id ?? "" } })}
                />
              ))}
            </>
          )
        }
      </QueryGate>
    </Screen>
  );
}
