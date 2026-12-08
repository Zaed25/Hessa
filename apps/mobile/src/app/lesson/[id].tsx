import { useLocalSearchParams } from "expo-router";
import { LessonDetailScreen } from "../../features/lesson-detail/LessonDetailScreen";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LessonDetailScreen lessonId={id} />;
}
