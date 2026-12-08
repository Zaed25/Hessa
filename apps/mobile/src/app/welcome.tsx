import { useLocalSearchParams } from "expo-router";
import { WelcomeScreen } from "../features/auth/WelcomeScreen";

export default function Welcome() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return <WelcomeScreen next={next} />;
}
