import { Redirect } from "expo-router";
import { useDemo } from "../data/provider";

export default function Index() {
  const { session, signedIn } = useDemo();
  if (!signedIn) return null;
  return <Redirect href={session.role === "teacher" ? "/day" : "/children"} />;
}
