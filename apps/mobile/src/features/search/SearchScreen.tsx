import { router } from "expo-router";
import { isNarrowed, type SearchFilters } from "@hessa/domain";
import { useState } from "react";
import { Linking } from "react-native";
import { SUPPORT_WHATSAPP } from "../../lib/support";
import { Button, Chip, colors, EmptyState, Row, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { LinkGuardianBanner } from "../student-account/LinkGuardianBanner";
import { SearchAsk } from "../assistant/SearchAsk";
import { FilterPanel } from "./FilterPanel";
import { TeacherCard } from "./TeacherCard";
import { useCatalog, useGuardianChildren, useTeacherSearch } from "./useTeacherSearch";

export function SearchScreen() {
  const { session, now } = useDemo();
  const children = useGuardianChildren(session.userId);
  const catalog = useCatalog();
  const [childId, setChildId] = useState<string>();
  const [subjectId, setSubjectId] = useState("math");
  const child = children.data?.find((c) => c.id === childId) ?? children.data?.[0];
  const [filters, setFilters] = useState<SearchFilters>({});
  const results = useTeacherSearch({ child, subjectId, filters });

  return (
    <Screen>
      <LinkGuardianBanner />
      <SearchAsk
        subjects={catalog.data?.subjects}
        children={children.data}
        onApply={(r) => {
          if (r.subjectId) setSubjectId(r.subjectId);
          if (r.childId) setChildId(r.childId);
          setFilters(r.filters);
        }}
      />
      {session.role === "student" ? null : (
      <Section title={ar.search.child}>
        <Row wrap>
          {children.data?.map((c) => (
            <Chip key={c.id} label={`${c.name} · ${nameOf(catalog.data?.grades, c.gradeId)}`} selected={c.id === child?.id} onPress={() => setChildId(c.id)} />
          ))}
        </Row>
        {children.data?.length === 0 ? <NoChild /> : null}
      </Section>
      )}
      <Section title={ar.search.subject}>
        <Row wrap>
          {catalog.data?.subjects.map((s) => (
            <Chip key={s.id} label={s.name} selected={s.id === subjectId} onPress={() => setSubjectId(s.id)} />
          ))}
        </Row>
      </Section>
      <FilterPanel filters={filters} onChange={setFilters} />
      <QueryGate query={results}>
        {(list) =>
          list.length === 0 ? (
            <NoResults narrowed={isNarrowed(filters)} onWiden={() => setFilters({})} />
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

/** Nothing matched: widen first if the family narrowed it, then talk to us (round 3 decision 4). */
function NoResults({ narrowed, onWiden }: { narrowed: boolean; onWiden: () => void }) {
  return (
    <EmptyState
      title={ar.search.empty}
      body={narrowed ? ar.search.emptyNarrowed : ar.search.emptyBody}
      action={
        <Row wrap>
          {narrowed ? <Button label={ar.search.widen} onPress={onWiden} /> : null}
          <Button kind="secondary" label={ar.search.whatsapp} onPress={() => void Linking.openURL(SUPPORT_WHATSAPP)} />
        </Row>
      }
    />
  );
}

/** Search needs the child's grade and area, so a new family adds the child first (G2). */
function NoChild() {
  return (
    <>
      <Text color={colors.muted}>{ar.child.searchNoChildren}</Text>
      <Button label={ar.child.add} onPress={() => router.push("/child/new")} />
    </>
  );
}
