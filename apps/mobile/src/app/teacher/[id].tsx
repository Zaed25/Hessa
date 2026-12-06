import { useLocalSearchParams } from "expo-router";
import { TeacherProfileScreen } from "../../features/teacher-profile/TeacherProfileScreen";

export default function TeacherRoute() {
  const { id, childId } = useLocalSearchParams<{ id: string; childId?: string }>();
  return <TeacherProfileScreen teacherId={id} childId={childId || undefined} />;
}
