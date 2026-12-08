import { useLocalSearchParams } from "expo-router";
import { EditOfferingScreen } from "../../features/offerings/EditOfferingScreen";

export default function EditOffering() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditOfferingScreen id={id} />;
}
