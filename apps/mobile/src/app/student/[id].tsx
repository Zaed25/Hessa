import { useLocalSearchParams } from "expo-router";
import { StudentDetailScreen } from "../../features/students/StudentDetailScreen";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StudentDetailScreen studentId={id} />;
}
