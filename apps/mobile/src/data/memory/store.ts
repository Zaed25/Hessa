import { DEFAULT_STUDENT_POLICY, type Instant, type Notice, type NoticePrefs, type StudentPolicy } from "@hessa/domain";
import type { Guardian, GuardianLink, Invite, LedgerRecord, Lesson, Named, Offering, PlanRecord, ProgressNote, Review, Session, Student, Teacher, TrialRequestRecord } from "../types";
import { syncPlans } from "./plan-sync";
import { seedLedger, seedNotes } from "./seed/money";
import { seedPlans } from "./seed/plans";
import { seedLessons, seedTrials, DEMO_NOW } from "./seed/activity";
import { areas, grades, subjects } from "./seed/catalog";
import { guardians, students } from "./seed/families";
import { offerings, teachers } from "./seed/teachers";

export interface State {
  now: Instant;
  session: Session | null;
  subjects: Named[];
  grades: Named[];
  areas: Named[];
  teachers: Teacher[];
  offerings: Offering[];
  guardians: Guardian[];
  students: Student[];
  invites: Invite[];
  lessons: Lesson[];
  trials: TrialRequestRecord[];
  plans: PlanRecord[];
  ledger: LedgerRecord[];
  notes: ProgressNote[];
  guardianLinks: GuardianLink[];
  /** Per account: which notices also reach the phone (round 5a). Missing means all on. */
  noticePrefs: Record<string, NoticePrefs>;
  /** Ratings (round 5c), one per account per teacher. */
  reviews: Review[];
  /** In-app notices (round 5b); each names the account it is for. */
  notices: Notice[];
  /** The last notice seq each account saw on الأخبار: later ones are unread. */
  noticesSeen: Record<string, number>;
  /** Family and student accounts that were deleted: they can no longer sign in (PRD §16.11). */
  deletedAccounts: string[];
  /** Platform settings the Hessa team sets from the control panel. */
  policy: StudentPolicy;
  nextId: number;
}

function initialState(): State {
  const seeded: State = {
    now: DEMO_NOW,
    // The app opens on the welcome screen; the demo panel can still jump to anyone.
    session: null,
    subjects, grades, areas, teachers, offerings, guardians, students,
    invites: [],
    lessons: seedLessons(),
    trials: seedTrials(),
    plans: seedPlans(),
    ledger: [],
    notes: [],
    guardianLinks: [],
    noticePrefs: {},
    notices: [],
    reviews: [],
    noticesSeen: {},
    deletedAccounts: [],
    policy: DEFAULT_STUDENT_POLICY,
    nextId: 1,
  };
  const synced = syncPlans(seeded, true);
  return { ...synced, ledger: seedLedger(synced.lessons, synced.teachers), notes: seedNotes(synced.lessons) };
}

type Listener = () => void;

/**
 * The mockup's in-memory database. Every write bumps `version` so hooks reload.
 * It resets on app reload; persistence arrives with the real API.
 */
export class MemoryStore {
  state: State = initialState();
  version = 0;
  private listeners = new Set<Listener>();

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getVersion = (): number => this.version;

  update(change: (state: State) => State): void {
    this.state = change(this.state);
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  }

  newId(prefix: string): string {
    const id = `${prefix}-${this.state.nextId}`;
    this.state = { ...this.state, nextId: this.state.nextId + 1 };
    return id;
  }

  reset(): void {
    this.update(() => initialState());
  }
}
