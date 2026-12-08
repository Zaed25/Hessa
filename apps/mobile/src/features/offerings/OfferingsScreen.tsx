import { router } from "expo-router";
import { Button, EmptyState, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { OfferingCard } from "./OfferingCard";
import { useOfferings } from "./useOfferings";

/** T9: every subject with its price; edit, pause, or add another. */
export function OfferingsScreen() {
  const data = useOfferings();
  return (
    <Screen footer={<Button label={ar.offerings.add} onPress={() => router.push("/offerings/new")} />}>
      <Text variant="title">{ar.offerings.title}</Text>
      <QueryGate query={data}>
        {(d) => (d.offerings.length === 0 ? <EmptyState title={ar.offerings.empty} /> : d.offerings.map((o) => <OfferingCard key={o.id} offering={o} data={d} />))}
      </QueryGate>
    </Screen>
  );
}
