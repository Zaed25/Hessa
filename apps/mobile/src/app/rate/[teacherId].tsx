import { useLocalSearchParams } from "expo-router";
import { RateScreen } from "../../features/reviews/RateScreen";

export default function RateRoute() {
  const { teacherId } = useLocalSearchParams<{ teacherId: string }>();
  return <RateScreen teacherId={teacherId} />;
}
