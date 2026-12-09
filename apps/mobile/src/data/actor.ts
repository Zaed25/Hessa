import type { BookingActor } from "@hessa/domain";
import type { Session } from "./types";

/** The person acting, from the session: a student for themself, anyone else as a guardian. */
export const actorOf = (session: Session): BookingActor => ({ role: session.role === "student" ? "student" : "guardian", id: session.userId });
