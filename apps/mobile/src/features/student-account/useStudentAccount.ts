import { useQuery } from "../../data/provider";

/** The signed-in student's own account (PRD §20). */
export const useStudentAccount = () => useQuery("student-me", (r) => r.students.me());
