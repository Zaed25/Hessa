import type { MonthIncome, MonthKey, DeletionImpact, Notice, ReviewError, NoticePrefs, Account, AgeBand, BookingActor, StudentError, StudentPolicy, ChildDraft, ChildError, BookingError, HolidayError, ScheduleException, WeeklyWindow, CancellationPolicy, OfferingDraft, OfferingImpact, ScheduleError, SetupError, SetupStep, TeacherSchedule, LoginError, NewAccount, DeclineReason, InviteError, FamilyCancellation, Instant, LedgerError, LedgerSummary, LocalDate, Occurrence, PaymentMethod, PlanError, PlanSlot, RecordError, Result, SearchIntent, TeacherIntent, TrialError } from "@hessa/domain";
import type { GuardianLink, Charge, Invite, LedgerRecord, Lesson, Mode, Named, NoteRating, Offering, PlanRecord, ProgressNote, Review, Session, Student, Teacher, TrialRequestRecord } from "./types";

/*
 * The screens only see these interfaces. Today they run in memory; after the mockup is
 * approved an API implementation replaces them without touching the screens.
 *
 * TODO(backend): the memory versions trust the ids they are given. The API must check
 * ownership on every call (the guardian owns the child, the teacher teaches the student)
 * and enforce it in the database, with a test that a teacher never reaches a minor's
 * data outside what the guardian sees.
 */

/** Mobile number and SMS code (G1). The mockup sends no SMS: any six digits pass. */
export interface AuthRepository {
  /** Checks the number and sends the code; returns the number in its saved form. */
  requestCode(phone: string): Promise<Result<string, LoginError>>;
  /** Accounts already on this number once the code is right; none means a new person. */
  verify(input: { phone: string; code: string }): Promise<Result<Account[], LoginError>>;
  /** Signs in to one of the accounts verify returned. */
  signIn(input: { phone: string; accountId: string }): Promise<Result<Session, "not_found">>;
  signUp(input: NewAccount & { phone: string }): Promise<Result<Session, LoginError | "already_registered">>;
  signOut(): void;
}

export interface CatalogRepository {
  subjects(): Promise<Named[]>;
  grades(): Promise<Named[]>;
  areas(): Promise<Named[]>;
}

export interface TeacherRepository {
  list(): Promise<Teacher[]>;
  get(id: string): Promise<Teacher | undefined>;
  offerings(teacherId?: string): Promise<Offering[]>;
  /** Steps that still keep this teacher out of search (T1). */
  setupMissing(teacherId: string): Promise<SetupStep[]>;
  addOffering(input: OfferingDraft & { teacherId: string }): Promise<Result<Offering, SetupError | "not_found">>;
  setPlaces(input: { teacherId: string; homeAreaId?: string; serviceAreaIds: string[] }): Promise<Result<Teacher, SetupError | "not_found">>;
  setSchedule(input: { teacherId: string; schedule: TeacherSchedule }): Promise<Result<Teacher, ScheduleError | "not_found">>;
  setProfile(input: { teacherId: string; bio: string; policy: CancellationPolicy }): Promise<Result<Teacher, "not_found">>;
  /** T9: a new price applies to new requests only; plans change only through repricePlans. */
  updateOffering(input: OfferingDraft & { teacherId: string; id: string }): Promise<Result<Offering, SetupError | "not_found">>;
  setOfferingPaused(input: { teacherId: string; id: string; paused: boolean }): Promise<Result<Offering, "not_found">>;
  /** What stays as it is, shown before a pause or a price change. */
  offeringImpact(input: { teacherId: string; id: string }): Promise<OfferingImpact>;
  /** "Change their price too": each running plan on the subject gets the new price from a date. */
  repricePlans(input: { teacherId: string; id: string; price: number; effectiveFrom: LocalDate }): Promise<Result<number, PlanActionError>>;
  /** T4: booked lessons a day off would cancel, shown before it is saved. */
  previewHoliday(input: { teacherId: string; exception: ScheduleException }): Promise<{ lessons: Lesson[]; late: number }>;
  /** Saves the day off and cancels its lessons with no fee; each family sees why. */
  addHoliday(input: { teacherId: string; exception: ScheduleException }): Promise<Result<{ cancelled: number }, HolidayError | "not_found">>;
  /** That time off is open again (a whole day, or the part starting at startMin); lessons already cancelled stay cancelled. */
  removeHoliday(input: { teacherId: string; date: LocalDate; startMin?: number }): Promise<Result<Teacher, "not_found">>;
  /** Booked lessons outside these weekly hours: they stay, and are listed for the teacher. */
  outsideHours(input: { teacherId: string; windows: WeeklyWindow[] }): Promise<Lesson[]>;
}

export interface AvailabilityRepository {
  /** Start times the teacher can take, also avoiding the child's other lessons when given. */
  freeSlots(input: { teacherId: string; durationMin: number; studentId?: string }): Promise<Instant[]>;
}

export interface StudentRepository {
  /** The guardian's children, without archived ones. */
  byGuardian(guardianId: string): Promise<Student[]>;
  archived(guardianId: string): Promise<Student[]>;
  /** The guardian's own area: the usual answer for a new child. */
  homeArea(guardianId: string): Promise<string | undefined>;
  get(id: string): Promise<Student | undefined>;
  /** G2: the family adds a child itself, for the search route. */
  add(input: ChildDraft & { guardianId: string }): Promise<Result<Student, ChildError | "not_found">>;
  update(input: ChildDraft & { id: string; guardianId: string }): Promise<Result<Student, ChildError | "not_found">>;
  /** Whether "أرشف" is open, shown before the family taps it. */
  archiveCheck(input: { id: string; guardianId: string }): Promise<Result<true, ChildError | "not_found">>;
  /** Hidden from ولادي, search and booking; notes and the ledger stay. Refused while a plan runs. */
  archive(input: { id: string; guardianId: string }): Promise<Result<Student, ChildError | "not_found" | "own_account">>;
  restore(input: { id: string; guardianId: string }): Promise<Result<Student, "not_found">>;
  /** The children the signed-in person acts for: a guardian's children, or a student themself. */
  mine(): Promise<Student[]>;
  /** The signed-in student's own account (PRD §20); undefined for anyone else. */
  me(): Promise<StudentAccount | undefined>;
  /** The student asks a guardian to link, by number; a new number replaces one not confirmed. */
  requestGuardian(input: { guardianPhone: string }): Promise<Result<GuardianLink, InviteError | "not_found" | "own_number">>;
  /** Students asking the signed-in guardian to link: shown on ولادي. */
  linksWaiting(guardianId: string): Promise<{ link: GuardianLink; studentName: string }[]>;
  acceptLink(input: { code: string; guardianId: string }): Promise<Result<Student, InviteError | "not_found">>;
}

export interface StudentAccount {
  student: Student;
  ageBand: AgeBand;
  guardian?: { name: string };
  waiting?: GuardianLink;
  policy: StudentPolicy;
}

export interface NewStudentInput {
  teacherId: string;
  name: string;
  gradeId: string;
  offeringId: string;
  mode: Mode;
  guardianPhone: string;
  notes?: string;
}

/** Teacher first (PRD §19.4): add a student you already teach, then the guardian joins by link. */
export interface InviteRepository {
  add(input: NewStudentInput): Promise<Result<Invite, InviteError | "not_found" | "offering_paused">>;
  forTeacher(teacherId: string): Promise<Invite[]>;
  /** What the guardian sees on opening the link. */
  open(code: string): Promise<{ invite: Invite; student: Student; teacher: Teacher } | undefined>;
  /** The signed-in guardian confirms the child; it moves to their account. */
  join(input: { code: string; guardianId: string }): Promise<Result<Student, InviteError | "not_found">>;
  /** Links a teacher sent to this guardian's number, not yet confirmed: shown on "ولادي". */
  waitingFor(guardianId: string): Promise<{ invite: Invite; childName: string; teacherName: string }[]>;
  /** Mockup only: links not yet opened, so the demo panel can open one. */
  pending(): Promise<Invite[]>;
}

export interface LessonRepository {
  byTeacher(teacherId: string): Promise<Lesson[]>;
  byStudent(studentId: string): Promise<Lesson[]>;
  /** Distinct students with upcoming plan lessons in the booking horizon. */
  activePlanStudents(teacherId: string): Promise<number>;
  get(id: string): Promise<Lesson | undefined>;
  record(input: { lessonId: string; status: Lesson["status"] }): Promise<Result<Charge, "not_found" | RecordError>>;
  /** What a family cancellation would cost now, shown before they confirm (PRD 16.5). */
  previewCancel(lessonId: string): Promise<FamilyCancellation | undefined>;
  cancelByFamily(lessonId: string): Promise<Result<FamilyCancellation, "not_found" | "invalid_state">>;
  /** After a dispute: change a recorded outcome; the old charge is reversed and the new one added (PRD 18). */
  correct(input: { lessonId: string; status: Lesson["status"]; reason: string }): Promise<Result<Charge, "not_found" | "invalid_state" | LedgerError>>;
}

export type SendTrialInput = {
  /** Who sends it, a guardian or the student themself: the mockup's stand-in for the server session. */
  actor: BookingActor;
  studentId: string;
  offeringId: string;
  mode: Mode;
  start: Instant;
  message?: string;
};

export type TrialActionError = TrialError | BookingError | StudentError | "not_found" | "slot_unavailable";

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
  /** The linked guardian says yes to a minor's home-visit request; it then goes to the teacher (PRD §20). */
  guardianApprove(input: { id: string; guardianId: string }): Promise<Result<TrialRequestRecord, TrialActionError>>;
  guardianDecline(input: { id: string; guardianId: string }): Promise<Result<TrialRequestRecord, TrialActionError>>;
}

export interface PairLedger {
  teacherId: string;
  studentId: string;
  summary: LedgerSummary;
}

/** Ledger actions act as the signed-in person: family or teacher (PRD 16.14). */
export interface LedgerRepository {
  forPair(input: { teacherId: string; studentId: string }): Promise<{ entries: LedgerRecord[]; summary: LedgerSummary }>;
  pairsForStudents(studentIds: string[]): Promise<PairLedger[]>;
  pairsForTeacher(teacherId: string): Promise<PairLedger[]>;
  /** With `lessonId` when paying for one lesson right after it (PRD §20). */
  logPayment(input: { teacherId: string; studentId: string; amount: number; method: PaymentMethod; lessonId?: string }): Promise<Result<LedgerRecord, LedgerError>>;
  confirm(id: string): Promise<Result<LedgerRecord, LedgerError | "not_found">>;
  reject(input: { id: string; reason: string }): Promise<Result<LedgerRecord, LedgerError | "not_found">>;
  withdraw(id: string): Promise<Result<LedgerRecord, LedgerError | "not_found">>;
  dispute(id: string): Promise<Result<LedgerRecord, LedgerError | "not_found">>;
  uphold(id: string): Promise<Result<LedgerRecord, LedgerError | "not_found">>;
  reverse(input: { id: string; reason: string }): Promise<Result<LedgerRecord, LedgerError | "not_found">>;
  /** T10 (round 5d): the signed-in teacher's month, worked out from lessons and the ledger. */
  income(month: MonthKey): Promise<MonthIncome & { names: Record<string, string> }>;
}

export interface NoteRepository {
  forStudent(studentId: string): Promise<ProgressNote[]>;
  forLesson(lessonId: string): Promise<ProgressNote | undefined>;
  save(input: { lessonId: string; covered: string; homework: string; rating?: NoteRating }): Promise<Result<ProgressNote, "not_found" | "not_done">>;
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

export interface PriceDraft {
  id: string;
  price: number;
  effectiveFrom: LocalDate;
}

export type PlanActionError = PlanError | StudentError | "not_found" | "has_conflicts" | "offering_paused" | "not_your_child" | "guardian_must_accept";

export interface PlanRepository {
  forTeacher(teacherId: string): Promise<PlanRecord[]>;
  forStudents(studentIds: string[]): Promise<PlanRecord[]>;
  get(id: string): Promise<PlanRecord | undefined>;
  /** First four weeks of a draft, split into lessons that fit and lessons that clash. */
  preview(draft: PlanDraft): Promise<{ ok: Occurrence[]; conflicts: Occurrence[] }>;
  offer(draft: PlanDraft): Promise<Result<PlanRecord, PlanActionError>>;
  /** The family answers an offer: a guardian for their child, or the student themself. */
  accept(input: { id: string; actor: BookingActor }): Promise<Result<PlanRecord, PlanActionError>>;
  decline(input: { id: string; actor: BookingActor }): Promise<Result<PlanRecord, PlanActionError>>;
  /** The teacher's new price applies at once from its date; the family sees a notice (PRD §19.3). */
  changePrice(input: PriceDraft): Promise<Result<PlanRecord, PlanActionError>>;
  /** How many booked lessons a price change would touch, shown before the teacher sends it. */
  previewPrice(input: PriceDraft): Promise<{ count: number; first?: Instant; oldPrice?: number }>;
  pause(input: { id: string; from: LocalDate; to: LocalDate }): Promise<Result<PlanRecord, PlanActionError>>;
  end(id: string): Promise<Result<PlanRecord, PlanActionError>>;
}

/**
 * Platform settings (round 4). TODO(backend): only the Hessa team's admin role can change
 * them, from the control panel; the mockup shows them on the demo panel.
 */
export interface PlatformRepository {
  policy(): Promise<StudentPolicy>;
  setPolicy(policy: StudentPolicy): Promise<StudentPolicy>;
}

/** A family or student account's own page, "حسابي" (round 5a). */
export interface MyAccount {
  role: "guardian" | "student";
  id: string;
  name: string;
  phone: string;
  prefs: NoticePrefs;
}

/**
 * Acts as the signed-in family or student. TODO(backend): the server checks the session,
 * and deleting also ends the session everywhere and keeps the ledger for the teacher.
 */
export interface AccountRepository {
  me(): Promise<MyAccount | undefined>;
  rename(name: string): Promise<Result<MyAccount, "name_required" | "not_found">>;
  setPrefs(prefs: NoticePrefs): Promise<Result<MyAccount, "not_found">>;
  /** What deleting would change, shown before the person confirms (PRD §16.11). */
  deletionImpact(): Promise<DeletionImpact>;
  /** Ends running plans, declines open offers, signs out. The ledger never changes. */
  deleteAccount(): Promise<Result<DeletionImpact, "not_found">>;
}

/** الأخبار (round 5b): only the signed-in account's own notices. */
export interface NoticeRepository {
  mine(): Promise<Notice[]>;
  unread(): Promise<number>;
  /** Opening the page marks everything up to now as seen. */
  markSeen(): Promise<void>;
}

/** What anyone reading a teacher's profile sees of a rating: never who wrote it. */
export type PublicReview = Pick<Review, "id" | "stars" | "comment" | "at">;
export interface PendingReview {
  teacherId: string;
  teacherName: string;
}

/** Ratings (round 5c): always as the signed-in account. */
export interface ReviewRepository {
  forTeacher(teacherId: string): Promise<PublicReview[]>;
  mine(teacherId: string): Promise<PublicReview | undefined>;
  canReview(teacherId: string): Promise<boolean>;
  /** Teachers with two lessons done and no rating yet from this account. */
  pending(): Promise<PendingReview[]>;
  save(input: { teacherId: string; stars: number; comment: string }): Promise<Result<PublicReview, ReviewError>>;
}

/** Mockup-only controls: who is signed in, and a clock the demo panel can move. */
/**
 * The assistant's language step (docs/ai-plan.md): words in, intents out. It never writes;
 * the screens resolve intents with the @hessa/domain rules and act through the other
 * repositories after "ثبّت". The memory version is a rule-based stand-in for the model.
 * The text is already masked: callers go through features/assistant/ask.ts, which turns the
 * user's own students' and children's names into tokens on the phone (PRD §22.3).
 * TODO(backend): the API calls one provider, validates its JSON with Zod, and stores no audio.
 */
export interface AssistantRepository {
  teacher(text: string): Promise<Result<TeacherIntent[], AssistantError>>;
  search(text: string): Promise<Result<SearchIntent, AssistantError>>;
}

export type AssistantError = "not_understood" | "unavailable";

export interface DemoRepository {
  /** Null until someone signs in. */
  session(): Session | null;
  setSession(session: Session): void;
  now(): Instant;
  advance(minutes: number): void;
  reset(): void;
}

export interface Repositories {
  auth: AuthRepository;
  catalog: CatalogRepository;
  teachers: TeacherRepository;
  availability: AvailabilityRepository;
  students: StudentRepository;
  invites: InviteRepository;
  lessons: LessonRepository;
  trials: TrialRepository;
  plans: PlanRepository;
  ledger: LedgerRepository;
  notes: NoteRepository;
  platform: PlatformRepository;
  account: AccountRepository;
  notices: NoticeRepository;
  reviews: ReviewRepository;
  assistant: AssistantRepository;
  demo: DemoRepository;
}
