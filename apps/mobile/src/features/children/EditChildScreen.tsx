import type { ChildDraft } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { Banner, Button, EmptyState, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import type { Student } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../teacher-setup/useSetup";
import { ArchiveChild } from "./ArchiveChild";
import { ChildForm } from "./ChildForm";

function useChildEditor(guardianId: string, id?: string) {
  return useQuery(`child-edit:${guardianId}:${id}`, async (r) => {
    const [children, grades, areas, homeAreaId] = await Promise.all([r.students.byGuardian(guardianId), r.catalog.grades(), r.catalog.areas(), r.students.homeArea(guardianId)]);
    return { child: children.find((c) => c.id === id), grades, areas, homeAreaId: homeAreaId ?? "" };
  });
}

/** G2: add a child (no id) or edit one; archiving sits under the form. */
export function EditChildScreen({ id }: { id?: string }) {
  const { session } = useDemo();
  const data = useChildEditor(session.userId, id);
  return (
    <Screen>
      <QueryGate query={data}>
        {(d) => (id && !d.child ? <EmptyState title={ar.common.loadError} /> : <Editor guardianId={session.userId} data={d} />)}
      </QueryGate>
    </Screen>
  );
}

type EditorData = NonNullable<ReturnType<typeof useChildEditor>["data"]>;

function Editor({ guardianId, data }: { guardianId: string; data: EditorData }) {
  const { save, error, busy } = useSave();
  const [added, setAdded] = useState<Student>();
  const { child } = data;
  const submit = (draft: ChildDraft) => void save(async (r) => {
    const result = child ? await r.students.update({ id: child.id, guardianId, ...draft }) : await r.students.add({ guardianId, ...draft });
    if (result.ok && child) router.back();
    if (result.ok && !child) setAdded(result.value);
    return result;
  });
  if (added) return <Added child={added} />;
  const initial = child ? { name: child.name, gradeId: child.gradeId, areaId: child.areaId } : { name: "", gradeId: "", areaId: data.homeAreaId };
  return (
    <>
      <Text variant="title">{child ? fill(ar.child.editTitle, { name: child.name }) : ar.child.addTitle}</Text>
      <ChildForm catalog={data} initial={initial} status={{ busy, error }} onSubmit={submit} />
      {child ? <ArchiveChild child={child} guardianId={guardianId} /> : null}
    </>
  );
}

/** Straight on to search: the reason a family adds a child itself. */
function Added({ child }: { child: Student }) {
  return (
    <>
      <Banner tone="success" text={fill(ar.child.added, { name: child.name })} />
      <Button label={ar.child.findTeacher} onPress={() => router.replace("/search")} />
    </>
  );
}
