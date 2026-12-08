import { Redirect } from "expo-router";
import { useDemo } from "../data/provider";
import { homePath } from "../features/auth/paths";

export default function Index() {
  const { session, signedIn } = useDemo();
  if (!signedIn) return null;
  return <Redirect href={homePath(session.role)} />;
}
