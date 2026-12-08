import { useLocalSearchParams } from "expo-router";
import { NoteEditorScreen } from "../../features/notes/NoteEditorScreen";

export default function Route() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  return <NoteEditorScreen lessonId={lessonId} />;
}
