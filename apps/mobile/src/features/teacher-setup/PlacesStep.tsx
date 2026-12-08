import { useState } from "react";
import { Banner, Button, Chip, Row, Text } from "@hessa/ui";
import { ar, errorText } from "../../i18n/ar";
import { Section } from "../shared/Section";
import { toggle } from "../shared/toggle";
import { useSave, type SetupData } from "./useSetup";

/** Step 2: asked only for the places the subject offers — home area, areas travelled to. */
export function PlacesStep({ data }: { data: SetupData }) {
  const modes = data.offerings.flatMap((o) => o.modes);
  const [homeAreaId, setHome] = useState(data.teacher?.homeAreaId || undefined);
  const [serviceAreaIds, setService] = useState<string[]>(data.teacher?.serviceAreaIds ?? []);
  const { save, error, busy } = useSave();
  return (
    <>
      <Text variant="title">{ar.setup.placesTitle}</Text>
      {modes.includes("teacher_home") ? (
        <Section title={ar.setup.homeArea}>
          <Row wrap>{data.areas.map((a) => <Chip key={a.id} label={a.name} selected={a.id === homeAreaId} onPress={() => setHome(a.id)} />)}</Row>
        </Section>
      ) : null}
      {modes.includes("student_home") ? (
        <Section title={ar.setup.serviceAreas}>
          <Row wrap>{data.areas.map((a) => <Chip key={a.id} label={a.name} selected={serviceAreaIds.includes(a.id)} onPress={() => setService(toggle(serviceAreaIds, a.id))} />)}</Row>
        </Section>
      ) : null}
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button label={ar.setup.next} loading={busy} onPress={() => save((r) => r.teachers.setPlaces({ teacherId: data.teacherId, homeAreaId, serviceAreaIds }))} />
    </>
  );
}
