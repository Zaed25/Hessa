import { useLocalSearchParams } from "expo-router";
import type { Mode } from "../../data/types";
import { PlanOfferScreen } from "../../features/plan-offer/PlanOfferScreen";

export default function NewPlanRoute() {
  const { studentId, offeringId, mode } = useLocalSearchParams<{ studentId: string; offeringId: string; mode: Mode }>();
  return <PlanOfferScreen studentId={studentId} offeringId={offeringId} mode={mode} />;
}
