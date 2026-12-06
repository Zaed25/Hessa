import type { BookingError, DeclineReason, Instant, LocalDate, Occurrence, PlanError, PlanSlot, RecordError, Result, TrialError } from "@hessa/domain";
import type { Charge, Lesson, Mode, Named, Offering, PlanRecord, Session, Student, Teacher, TrialRequestRecord } from "./types";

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

export interface PlanDraft {
  teacherId: string;
  studentId: string;
  offeringId: string;
  mode: Mode;
  slots: PlanSlot[];
  price: number;
  startsOn: LocalDate;
}

export type PlanActionError = PlanError | "not_found" | "has_conflicts" | "change_pending" | "no_change";

export interface PlanRepository {
  forTeacher(teacherId: string): Promise<PlanRecord[]>;
  forStudents(studentIds: string[]): Promise<PlanRecord[]>;
  get(id: string): Promise<PlanRecord | undefined>;
  /** First four weeks of a draft, split into lessons that fit and lessons that clash. */
  preview(draft: PlanDraft): Promise<{ ok: Occurrence[]; conflicts: Occurrence[] }>;
  offer(draft: PlanDraft): Promise<Result<PlanRecord, PlanActionError>>;
  accept(id: string): Promise<Result<PlanRecord, PlanActionError>>;
  decline(id: string): Promise<Result<PlanRecord, PlanActionError>>;
  proposePrice(input: { id: string; price: number; effectiveFrom: LocalDate }): Promise<Result<PlanRecord, PlanActionError>>;
  /** How many booked lessons a pending price change would touch. */
  previewPrice(id: string): Promise<{ count: number; first?: Instant; oldPrice?: number }>;
  answerPrice(input: { id: string; accept: boolean }): Promise<Result<PlanRecord, PlanActionError>>;
  pause(input: { id: string; from: LocalDate; to: LocalDate }): Promise<Result<PlanRecord, PlanActionError>>;
  end(id: string): Promise<Result<PlanRecord, PlanActionError>>;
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
  plans: PlanRepository;
  demo: DemoRepository;
}
