import { useLocalSearchParams } from "expo-router";
import { TrialBookingScreen } from "../../features/trial-booking/TrialBookingScreen";

export default function BookRoute() {
  const { teacherId, childId } = useLocalSearchParams<{ teacherId: string; childId?: string }>();
  return <TrialBookingScreen teacherId={teacherId} childId={childId || undefined} />;
}
