import { TeacherProfileScreen } from "../features/teacher-profile/TeacherProfileScreen";
import { useDemo } from "../data/provider";

/** T12: the signed-in teacher's own profile, as families see it. */
export default function MyProfileRoute() {
  const { session } = useDemo();
  return <TeacherProfileScreen teacherId={session?.userId ?? ""} preview />;
}
