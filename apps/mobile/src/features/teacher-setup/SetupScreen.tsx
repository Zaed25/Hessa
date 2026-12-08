import { router } from "expo-router";
import { Button, Card, colors, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { HoursStep } from "./HoursStep";
import { OfferingStep } from "./OfferingStep";
import { PlacesStep } from "./PlacesStep";
import { ProfileTodo } from "./ProfileTodo";
import { useSetupData, type SetupData } from "./useSetup";

const STEPS = ["offering", "places", "hours"] as const;

/** T1: shows the first step still missing; leaving and coming back resumes there. */
export function SetupScreen() {
  const data = useSetupData();
  return (
    <Screen>
      <QueryGate query={data}>{(d) => (d.missing.length ? <Step data={d} /> : <Done data={d} />)}</QueryGate>
    </Screen>
  );
}

function Step({ data }: { data: SetupData }) {
  const step = data.missing[0]!;
  return (
    <>
      <Text variant="caption" color={colors.muted}>{fill(ar.setup.progress, { step: formatNumber(STEPS.indexOf(step) + 1) })}</Text>
      <Text color={colors.muted}>{ar.setup.hint}</Text>
      <Card>
        {step === "offering" ? <OfferingStep data={data} /> : null}
        {step === "places" ? <PlacesStep data={data} /> : null}
        {step === "hours" ? <HoursStep data={data} /> : null}
      </Card>
    </>
  );
}

function Done({ data }: { data: SetupData }) {
  return (
    <>
      <Card>
        <Text variant="title">{ar.setup.doneTitle}</Text>
        <Text>{ar.setup.doneBody}</Text>
        <Button label={ar.setup.addStudent} onPress={() => router.push("/student/new")} />
        <Button kind="ghost" label={ar.setup.goDay} onPress={() => router.replace("/day")} />
      </Card>
      <ProfileTodo data={data} />
    </>
  );
}
