import { Redirect } from "expo-router";
import { useDemo } from "../data/provider";

export default function Index() {
  const { session } = useDemo();
  return <Redirect href={session.role === "teacher" ? "/day" : "/children"} />;
}
