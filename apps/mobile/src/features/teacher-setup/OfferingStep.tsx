import { Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { OfferingForm } from "../offerings/OfferingForm";
import { useSave, type SetupData } from "./useSetup";

/** Step 1: one subject, its grades and places, price and length. More come from "موادي وأسعاري". */
export function OfferingStep({ data }: { data: SetupData }) {
  const { save, error, busy } = useSave();
  return (
    <>
      <Text variant="title">{ar.setup.offeringTitle}</Text>
      <OfferingForm
        catalog={data}
        submitLabel={ar.setup.next}
        status={{ busy, error }}
        onSubmit={(draft) => void save((r) => r.teachers.addOffering({ teacherId: data.teacherId, ...draft }))}
      />
    </>
  );
}
