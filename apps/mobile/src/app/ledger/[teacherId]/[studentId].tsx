import { useLocalSearchParams } from "expo-router";
import { LedgerScreen } from "../../../features/ledger/LedgerScreen";

export default function LedgerRoute() {
  const { teacherId, studentId } = useLocalSearchParams<{ teacherId: string; studentId: string }>();
  return <LedgerScreen teacherId={teacherId} studentId={studentId} />;
}
