import type { BookingError, DeclineReason, Instant, RecordError, Result, TrialError } from "@hessa/domain";
import type { Charge, Lesson, Mode, Named, Offering, Session, Student, Teacher, TrialRequestRecord } from "./types";

/*
 * The screens only see these interfaces. Today they run in memory; after the mockup is
 * approved an API implementation replaces them without touching the screens.
 */

export interface CatalogRepository {
  subjects(): Promise<Named[]>;
  grades(): Promise<Named[]>;
  areas(): Promise<Named[]>;
}

export interface TeacherRepository {
  list(): Promise<Teacher[]>;
  get(id: string): Promise<Teacher | undefined>;
  offerings(teacherId?: string): Promise<Offering[]>;
}

export interface AvailabilityRepository {
  /** Start times the teacher can take, also avoiding the child's other lessons when given. */
  freeSlots(input: { teacherId: string; durationMin: number; studentId?: string }): Promise<Instant[]>;
}

export interface StudentRepository {
  byGuardian(guardianId: string): Promise<Student[]>;
  get(id: string): Promise<Student | undefined>;
}

export interface LessonRepository {
  byTeacher(teacherId: string): Promise<Lesson[]>;
  byStudent(studentId: string): Promise<Lesson[]>;
  /** Distinct students with upcoming plan lessons in the booking horizon. */
  activePlanStudents(teacherId: string): Promise<number>;
  record(input: { lessonId: string; status: Lesson["status"] }): Promise<Result<Charge, "not_found" | RecordError>>;
}

export type SendTrialInput = {
  /** The family sending it: the mockup's stand-in for the signed-in user on the server. */
  guardianId: string;
  studentId: string;
  offeringId: string;
  mode: Mode;
  start: Instant;
  message?: string;
};

export type TrialActionError = TrialError | BookingError | "not_found" | "slot_unavailable";

export interface TrialRepository {
  forStudents(studentIds: string[]): Promise<TrialRequestRecord[]>;
  forTeacher(teacherId: string): Promise<TrialRequestRecord[]>;
  send(input: SendTrialInput): Promise<Result<TrialRequestRecord, TrialActionError>>;
  accept(id: string): Promise<Result<TrialRequestRecord, TrialActionError>>;
  counter(input: { id: string; options: Instant[] }): Promise<Result<TrialRequestRecord, TrialActionError>>;
  decline(input: { id: string; reason: DeclineReason }): Promise<Result<TrialRequestRecord, TrialActionError>>;
  choose(input: { id: string; option: Instant }): Promise<Result<TrialRequestRecord, TrialActionError>>;
  declineCounter(id: string): Promise<Result<TrialRequestRecord, TrialActionError>>;
  withdraw(id: string): Promise<Result<TrialRequestRecord, TrialActionError>>;
}

/** Mockup-only controls: who is signed in, and a clock the demo panel can move. */
export interface DemoRepository {
  session(): Session;
  setSession(session: Session): void;
  now(): Instant;
  advance(minutes: number): void;
  reset(): void;
}

export interface Repositories {
  catalog: CatalogRepository;
  teachers: TeacherRepository;
  availability: AvailabilityRepository;
  students: StudentRepository;
  lessons: LessonRepository;
  trials: TrialRepository;
  demo: DemoRepository;
}
