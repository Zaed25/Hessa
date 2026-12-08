import { useLocalSearchParams } from "expo-router";
import { NotesScreen } from "../../features/notes/NotesScreen";

export default function Route() {
  const { studentId } = useLocalSearchParams<{ studentId: string }>();
  return <NotesScreen studentId={studentId} />;
}
