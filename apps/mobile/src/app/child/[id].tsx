import { useLocalSearchParams } from "expo-router";
import { EditChildScreen } from "../../features/children/EditChildScreen";

export default function EditChild() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditChildScreen id={id} />;
}
