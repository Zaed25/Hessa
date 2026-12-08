import { useLocalSearchParams } from "expo-router";
import { JoinScreen } from "../../features/invite/JoinScreen";

/** Opened from the teacher's link: hessa://join/<code>. */
export default function JoinRoute() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <JoinScreen code={code} />;
}
