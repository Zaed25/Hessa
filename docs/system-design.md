# Hessa: System Design (backend v1)

**Status:** draft from `architect`, waiting for founder review. **Date:** 2026-12-10.
**Sources:** `docs/prd.md` (§19 to §22 win over older sections), `docs/strategy.md`, `docs/ai-plan.md`, barada-labs ADR-0001 and ADR-0002, `docs/platform/core.md`, `apps/mobile/src/data/repositories.ts` and `types.ts`, the memory repos, and `packages/domain/src`.
**Scale:** about 120 teachers and a few thousand families and students in year one. Rough peak: around 300 active plans, about 2,000 lessons a week, and fewer than 5 write requests a second. Internet is weak and drops often, and Android comes first. Amounts are whole new Syrian pounds (`int`). Times are stored as `timestamptz` in UTC and shown in `Asia/Damascus` (UTC+3, no daylight saving).

---

## 0. Shape in one picture

```
 Expo app (Android first)                      VPS (Docker Compose)
 ┌───────────────────────────┐   HTTPS/JSON   ┌──────────────────────────────┐
 │ screens → hooks →          │  ───────────► │ apps/api (NestJS, 1 process)  │
 │ Repositories interface     │  Idempotency- │  controller → service → repo  │
 │  ├ memory/* (demo, tests)  │  Key on writes│  services call @hessa/domain  │
 │  └ http/*   (production)   │               │  cron runner (advisory lock)  │
 │ outbox (record/pay/note)   │               └───────┬───────────┬───────────┘
 │ maskNames (assistant)      │                       │ SQL       │ HTTPS (outbox)
 └───────────────────────────┘               PostgreSQL 16     SMS gateway, FCM,
                                              (one database)    1 LLM provider
```

- Everything is synchronous request and response, except **push, SMS, the plan horizon and the reminders**. Those run on an outbox table and a cron sweep in the same API process (ADR-H3).
- `packages/domain` stays pure, with no I/O and no Zod. `packages/contracts` (new) holds the Zod schemas for every request, response and AI intent, and is shared by the API and the app. `packages/*` never imports from `apps/*`, and lint checks this.

---

## 1. Use cases and lifecycles

### 1.1 Use cases (main flow, then alternate and error flows)

1. **Sign in (all).** Enter the phone number, then `requestCode`, then the 6-digit SMS code, then `verify`, which returns the accounts on that number. Then `signIn` (choose one) or `signUp`.
   - Alternate: one number can hold several roles (one account per role).
   - Errors: `phone_invalid`, `code_invalid`, `rate_limited` (3 codes per 10 minutes per number), `already_registered`.
2. **Teacher adds a student they already teach (§19.4).** The teacher enters a name, a grade, an offering and the guardian's phone. This creates an invite and a share link. The guardian opens it, signs in with that number, and `join` moves the child to the guardian's account.
   - Errors: `phone_mismatch`, `already_joined`, `grade_not_taught`, `offering_paused`.
3. **Family books a trial.** The family picks a child, an offering and a free slot, then calls `send`. The teacher can `accept`, `counter` (1 time) or `decline`. If countered, the family can `choose` or `declineCounter`.
   - Alternate: a minor booking a home visit goes to `awaiting_guardian` first, and the guardian approves or declines (§20).
   - Errors: `slot_unavailable`, `too_many_open_requests`, `guardian_required`, `deadline_passed`. If another request takes the time, this one becomes `time_taken`.
4. **Teacher offers a plan.** `preview` shows the first 4 weeks with any clashes, then `offer`. The family (guardian or student) calls `accept`, which generates lessons 28 days ahead.
   - Alternate: a clashing day is skipped and listed on the plan.
   - Errors: `has_conflicts`, `guardian_must_accept`, `offering_paused`.
5. **Teacher runs "يومي".** Record a lesson (done, absent or teacher cancelled), which writes the charge by policy. Then "قبضت" (a payment, confirmed at once). Then a note. All three work offline (§5).
6. **Family cancels a lesson.** `previewCancel` shows the fee, then `cancelByFamily`. Less than 24 hours before the start, the fee follows the teacher's policy.
7. **Ledger.** The family logs a payment, which stays pending. The teacher can `confirm` or `reject` it, or the family can `withdraw` it. The teacher corrects with `reverse` (a reason is required). `correct` reverses a lesson's charge and writes the new outcome's charge.
8. **Price change on running plans.** `previewPrice`, then `changePrice` from a date at least tomorrow. Lessons already done never change. The family gets a notice, not a question (§19.3).
9. **Student account (§20).** A student aged 13 or older signs up with a birth date, then calls `requestGuardian` with the guardian's phone. The guardian calls `acceptLink`. Platform policy decides whether booking needs the link first.
10. **Account deletion (§21).** `deletionImpact`, then `deleteAccount`, which:
    - ends running plans and declines open offers;
    - archives children who have no account of their own;
    - unlinks students who have their own account;
    - revokes every session.

    The ledger is never touched.
11. **Teacher assistant (§22).** The teacher types or dictates a sentence. The phone masks names and calls `POST /assistant/teacher`, which returns intents. The domain resolves them, the app shows a card, the teacher taps "ثبّت", and each action runs through the normal endpoints.

### 1.2 Lifecycles

**Trial request.** These states come from `domain/trial/transitions.ts`. The server stores `closes_at` from `closesAt()`.
```
awaiting_guardian ─approve→ pending ─accept→ confirmed (lesson row created)
        └─decline→ guardian_declined     ├─counter(1)→ countered ─choose→ confirmed
                                         │                ├─declineCounter→ counter_declined
                                         │                └─time passes→ counter_expired
                                         ├─decline(reason)→ declined
                                         ├─time passes→ expired
                                         ├─another request accepted on the time→ time_taken
any open state ─withdraw→ withdrawn
```

**Plan.**
```
offered ─accept→ active ⇄ paused (pause from..to, ≤60 days, either side) ─end→ ended
   └─decline→ declined      ("expired" kept for old data only)
```

**Lesson.** `holdsTime` means the statuses that block time in the exclusion constraints.
```
scheduled ─record→ done | student_absent | teacher_cancelled
scheduled ─family cancel→ cancelled (≥24h) | cancelled_late (<24h)
recorded ─correct(reason)→ another recorded status (old charge reversed, new charge written)
"awaiting record" is derived: scheduled AND ends_at ≤ now. No charge is made until someone records it.
```

**Ledger entry.** `kind` and `amount` never change. Only these status moves exist:
```
payment:  pending → confirmed | rejected (reject or withdraw, with reason)
charge:   confirmed → disputed → confirmed (uphold)
any confirmed or disputed (not a reversal) ─reverse→ a new reversal row (−amount, reason); at most one per entry
```

**Guardian link and invite.** `created → joined`, each only once. A new guardian-link request replaces one that has not joined yet.

**Account.** `active → deleted` (soft delete). The phone is cleared, so the number can sign up again.

---

## 2. Data model

### 2.1 ERD (text)

```
accounts 1─0..1 teachers ─< offerings, weekly_windows, schedule_exceptions, teacher_service_areas
accounts 1─0..1 guardians ─< students (guardian_id, nullable)
accounts 1─0..1 students.account_id (a student with their own account)
students ─< invites, guardian_links, trial_requests, plans, lessons, ledger_entries, progress_notes
teachers ─< teacher_students >─ students            (who may read whom)
plans ─< plan_slots, plan_prices, plan_skipped_dates;  plans ─< lessons
trial_requests 1─0..1 lessons;  lessons 1─0..1 progress_notes;  lessons ─< ledger_entries
ledger_entries 1─0..1 ledger_entries (reversal_of)
accounts ─< refresh_tokens, push_tokens, notices, reviews(author), ai_usage, idempotent_requests
platform_settings, audit_log, outbox, otp_codes (standalone)
```

### 2.2 Tables

Every table has `id uuid pk default gen_random_uuid()` unless stated otherwise. Every foreign key is `NOT NULL` unless stated otherwise. The enums mirror the domain unions exactly. Extensions: `pgcrypto`, `btree_gist`.

| Table | Columns (beyond id) | Constraints and indexes |
|---|---|---|
| `accounts` | `phone text null`, `role account_role`, `name text`, `notice_prefs jsonb`, `created_at`, `deleted_at null` | unique `(phone, role) WHERE deleted_at IS NULL`; check `deleted_at IS NOT NULL OR phone ~ '^09\d{8}$'` |
| `refresh_tokens` | `account_id`, `token_hash`, `created_at`, `expires_at`, `revoked_at null` | idx `(account_id)`. Access token lasts 15 minutes and refresh token 30 days (C-01) |
| `otp_codes` | `phone`, `code_hash`, `expires_at`, `attempts smallint`, `created_at` | idx `(phone, created_at)`. The rate limit is a count over 10 minutes |
| `subjects`, `grades`, `areas` | `name_ar`, `name_en` / `name`, `sort` | seeded; no admin screen (§17.2) |
| `teachers` | `account_id pk`, `gender`, `bio`, `years_exp`, `home_area_id`, `cancellation_policy default 'half'`, `gap_min check 0..60`, `max_lessons_per_day null`, `tier`, `verified_identity_at null`, `verified_degree_at null`, `suspended_at null` | — |
| `teacher_service_areas` | `teacher_id`, `area_id` | pk on both columns |
| `weekly_windows` | `teacher_id`, `weekday smallint 0..6`, `start_min`, `end_min` | check `end_min > start_min`; idx `(teacher_id)` |
| `schedule_exceptions` | `teacher_id`, `date date`, `start_min null`, `end_min null` | unique `(teacher_id, date, coalesce(start_min,-1))` |
| `offerings` | `teacher_id`, `subject_id`, `grade_ids text[]`, `modes lesson_mode[]`, `price int > 0`, `duration_min`, `trial_price int`, `trial_duration_min`, `paused_at null` | check `trial_price BETWEEN 0 AND price`; idx `(teacher_id)` |
| `guardians` | `account_id pk`, `area_id` | — |
| `students` | `account_id null unique`, `guardian_id null`, `name`, `grade_id`, `area_id`, `notes null`, `birth_date date null`, `archived_at null`, `created_by_teacher null` | **no phone column** (§2.3); idx `(guardian_id)` |
| `teacher_students` | `teacher_id`, `student_id`, `source ('invite','trial','plan')`, `created_at` | pk `(teacher_id, student_id)`. This is the teacher's read-access list |
| `invites` | `code text pk` (10 random base32 chars), `teacher_id`, `student_id`, `offering_id`, `mode`, `guardian_phone`, `created_at`, `joined_at null` | idx `(guardian_phone) WHERE joined_at IS NULL` |
| `guardian_links` | `code pk`, `student_id`, `guardian_phone`, `created_at`, `joined_at null` | unique `(student_id) WHERE joined_at IS NULL` |
| `trial_requests` | `student_id`, `teacher_id`, `offering_id`, `subject_id`, `mode`, `duration_min`, `trial_price`, `sent_at`, `proposed_start`, `status`, `counter_option null`, `countered_at null`, `confirmed_start null`, `decline_reason null`, `message text null (≤500)`, `held_for_guardian bool`, `requested_by` (account), `closes_at null`, `updated_at` | idx `(teacher_id, status)`, `(student_id, status)`; partial idx `(closes_at) WHERE status IN ('pending','countered','awaiting_guardian')` |
| `plans` | `teacher_id`, `student_id`, `offering_id`, `mode`, `duration_min`, `starts_on date`, `status`, `offered_at`, `pause_from null`, `pause_to null`, `ended_at null` | idx `(teacher_id, status)`, `(student_id, status)` |
| `plan_slots` | `plan_id`, `weekday`, `start_min` | pk `(plan_id, weekday)` |
| `plan_prices` | `plan_id`, `effective_from date`, `price int > 0`, `changed_count int`, `created_at` | pk `(plan_id, effective_from)`. The newest row feeds `PlanRecord.notice` |
| `plan_skipped_dates` | `plan_id`, `date` | pk on both; rewritten by the horizon job |
| `lessons` | `teacher_id`, `student_id`, `offering_id`, `plan_id null`, `trial_request_id null unique`, `mode`, `starts_at`, `ends_at`, `status`, `price int ≥ 0`, `is_trial`, `holiday_late_notice bool null`, `recorded_at null`, `recorded_by null`, `updated_at` | see the constraints below |
| `progress_notes` | `lesson_id unique`, `teacher_id`, `student_id`, `covered ≤1000`, `homework ≤1000`, `rating null`, `created_at`, `updated_at` | idx `(student_id, created_at desc)` |
| `ledger_entries` | `teacher_id`, `student_id`, `kind`, `amount int`, `status`, `created_by party`, `created_by_account`, `at`, `lesson_id null`, `reversal_of null unique`, `reason null`, `method null`, `disputed_at null` | see §2.4; idx `(teacher_id, student_id, at)`, `(student_id)`, `(lesson_id)` |
| `reviews` | `teacher_id`, `author_account_id`, `stars 1..5`, `comment ≤500`, `created_at`, `updated_at` | unique `(teacher_id, author_account_id)`. Rating sum and count are an aggregate on read, never stored |
| `notices` | `seq bigserial pk`, `to_account_id`, `kind`, `key`, `params jsonb`, `href`, `at` | idx `(to_account_id, seq desc)`; purged after 180 days |
| `notice_seen` | `account_id pk`, `last_seq` | — |
| `push_tokens` | `token pk`, `account_id`, `platform`, `updated_at` | — |
| `outbox` | `seq bigserial pk`, `channel ('push','sms')`, `payload jsonb`, `attempts`, `next_attempt_at`, `sent_at null`, `last_error null` | partial idx `(next_attempt_at) WHERE sent_at IS NULL` |
| `idempotent_requests` | `account_id`, `key uuid`, `route`, `request_hash`, `status_code`, `response jsonb`, `created_at` | pk `(account_id, key)`; purged after 14 days |
| `platform_settings` | `key pk`, `value jsonb`, `updated_at`, `updated_by` | holds `student_policy` |
| `audit_log` | `seq bigserial pk`, `at`, `actor_account_id null`, `action`, `entity`, `entity_id`, `data jsonb` | idx `(entity, entity_id)` (C-12) |
| `ai_usage` | see §4.6 | idx `(account_id, at)` |

**Lesson constraints (PRD 16.2 and 16.13).**
```sql
ALTER TABLE lessons ADD CONSTRAINT lessons_time CHECK (ends_at > starts_at);
ALTER TABLE lessons ADD CONSTRAINT no_teacher_overlap EXCLUDE USING gist
  (teacher_id WITH =, tstzrange(starts_at, ends_at) WITH &&)
  WHERE (status IN ('scheduled','done','student_absent'));
ALTER TABLE lessons ADD CONSTRAINT no_student_overlap EXCLUDE USING gist
  (student_id WITH =, tstzrange(starts_at, ends_at) WITH &&)
  WHERE (status IN ('scheduled','done','student_absent'));
CREATE UNIQUE INDEX lessons_plan_slot ON lessons (plan_id, starts_at) WHERE plan_id IS NOT NULL; -- idempotent generation
CREATE INDEX lessons_awaiting ON lessons (teacher_id, ends_at) WHERE status = 'scheduled';
```
- A trigger `lesson_price_frozen` rejects any `UPDATE` of `price` when `OLD.status <> 'scheduled'`. Done lessons keep their price (PRD 17.7 #12).
- The gap between lessons is checked in the domain, under a per-teacher lock (ADR-H6).

### 2.3 Minor protection, enforced on the server

1. **A minor's phone is never sent to a teacher, by construction.** Phones live only in `accounts.phone`. `students` has no phone column.
   - Teacher-facing data comes from one query, `studentForTeacher`, whose type has a single derived field, `contactPhone`. It is computed by a new domain function `contactPhoneForTeacher({ ageBand, guardianPhone, ownPhone, shared })`:
     - with a linked guardian: the guardian's phone;
     - an adult with no guardian: the student's own phone;
     - a minor with no guardian: `""`.
   - It is only filled when `phonesShared()` is true for that pair. The `Student.phone` and `Student.guardianPhone` fields in the app's `Student` type are filled only for family-side callers.
   - The response Zod schema for teacher routes is `.strict()` and has no `phone` key, so serialising one fails the request instead of leaking it.
   - Test: for every teacher route, seed a minor that has a phone and assert that the phone string does not appear in the response body.
2. **No channel the guardian can't see.** Visibility is decided **per student, never per author or per row**. Every family-side read authorises with `familySide(studentId) = {linked guardian account, student's own account}`.
   - No table has a "visible to the student only" flag, and no endpoint filters by "who wrote it". So a minor's trial `message`, notes, plan offers, ledger lines and notices are all readable by the linked guardian. That includes history from before the link, because reads go by `student_id`.
   - Notices to a minor are always duplicated to the guardian (`familyRecipients`).
   - In v1 there is no chat (§19.6). The channels are: trial message, note, plan or price notice, call button, and review comment. A minor with a linked guardian cannot review (`guardian_rates`).
   - Test: for each student-scoped route, the guardian's response is a superset of the minor's response.
3. **Open gap (founder decision).** After a trial is confirmed, `RequestCard` shows the **teacher's phone** to whoever booked, which can be a minor. A phone call is a channel the guardian cannot see.
   - Proposal: the API returns `Teacher.phone = ""` to a minor account that has a linked guardian. The guardian gets the number. The card would show "يتواصل الأستاذ مع وليّ أمرك".
4. **Home visits.** `held_for_guardian` requests never appear in teacher queries: `WHERE NOT held_for_guardian` is in the single `trialsForTeacher` repo function. The address follows existing rules (area only, no GPS).
5. **Platform policy** (`guardian_link`, `home_visit_approval`) is read from `platform_settings` in the same transaction as every booking write and passed to `canStudentBook` and `needsGuardianApproval`. The app's own checks are only a convenience.

### 2.4 The ledger is append-only and the balance is computed

- **The database role** used by the API has `SELECT, INSERT, UPDATE` on `ledger_entries`, with no `DELETE` and no `TRUNCATE`.
- **Trigger `ledger_guard`.**
  - `BEFORE DELETE`: raise.
  - `BEFORE UPDATE`: raise if any of `teacher_id, student_id, kind, amount, created_by, created_by_account, at, lesson_id, reversal_of, method` changes.
  - It allows only these status moves:
    - `pending→confirmed`;
    - `pending→rejected` (needs `reason`);
    - `confirmed→disputed` (needs `disputed_at` set from null);
    - `disputed→confirmed`.
  - `reason` and `disputed_at` can only go from null to a value.
- **Checks.**
  - `kind='payment'` → `amount < 0 AND method IS NOT NULL`
  - `kind='charge'` → `amount > 0 AND lesson_id IS NOT NULL`
  - `kind IN ('reversal','adjustment')` → `reason IS NOT NULL`
  - `kind='reversal'` → `reversal_of IS NOT NULL`
  - `amount <> 0`. A zero charge is never written (PRD 18 #5).
- **At most one reversal per entry:** `UNIQUE (reversal_of)`.
- **One live charge per lesson:** enforced in the service by locking the `lessons` row (`SELECT … FOR UPDATE`) in the same transaction that writes the charge or the correction.
- **Balance:** `forPair` loads the pair's rows and runs `summarize()` from the domain. `pairsForTeacher` loads the teacher's rows once and groups them in memory. That is about 30 pairs × 100 rows a year. There is no stored balance and no SQL balance view, so the domain stays the single formula.
- **Audit:** every ledger insert or status change, and every lesson status change, writes an `audit_log` row in the same transaction.

---

## 3. API contract

### 3.1 Conventions

- REST over JSON at `/v1`, with OpenAPI generated from the `packages/contracts` Zod schemas. Instants are epoch milliseconds (`number`, like the domain's `Instant`). Dates are `"YYYY-MM-DD"` Damascus local.
- **The session decides who acts.** Interface inputs like `teacherId`, `guardianId` and `actor` are compared to the session, and a mismatch returns `403 {error:"not_allowed"}`. They are never trusted.
- **Errors match the domain `Result` codes exactly.**

  | HTTP | Body | When |
  |---|---|---|
  | 400 | `{error:"bad_request", issues}` | Zod failed (a client bug) |
  | 401 | `{error:"unauthenticated"}` | expired or missing token |
  | 403 | `{error:"not_allowed" \| "not_your_child"}` | ownership |
  | 404 | `{error:"not_found"}` | missing, **or not visible to the caller** (no leak that it exists) |
  | 409 | `{error:<domain code>}` | any rule refusal: `invalid_state`, `slot_unavailable`, `has_conflicts`, `already_recorded`, `guardian_required`, `amount_invalid`, … |
  | 429 | `{error:"rate_limited"}` | OTP, assistant |

  The HTTP repo turns 403, 404 and 409 into `err(code)`. That is the same `Result` the memory repo returns, so screens and `errorText()` don't change. 400 and 5xx throw, and `useQuery` shows the error state.
- An exclusion violation (`23P01`) maps to `slot_unavailable`, or to `student_busy` (new code) when the student constraint fired. PRD 16.13 shows "الولد صار عندو حصة بهالوقت".
- Every `POST`, `PUT` or `DELETE` accepts an `Idempotency-Key: <uuid>` header (§5).

**Roles:** T = teacher, G = guardian, S = student account, A = Hessa admin, P = public. "Fam" means G for their own child, or S for themself.

### 3.2 Endpoints by module

| Repository method | Endpoint | Who |
|---|---|---|
| **auth** `requestCode` | `POST /auth/code {phone}` → `{phone}` | P (3 per 10 min per phone, 20 per hour per IP) |
| `verify` | `POST /auth/verify {phone,code}` → `{accounts, verifyToken}` (5 min) | P |
| `signIn` / `signUp` | `POST /auth/sign-in {accountId}` / `POST /auth/sign-up {NewAccount}`, both with `verifyToken`, → `{session, access, refresh}` | P |
| refresh / `signOut` | `POST /auth/refresh`, `POST /auth/sign-out` | any |
| **catalog** ×3 | `GET /catalog` → `{subjects,grades,areas}` (ETag, cached 1 day) | P |
| **teachers** `list`/`get` | `GET /teachers`, `GET /teachers/:id` → public profile plus `isFull`; `phone` is `""` unless `phonesShared` with the caller (§2.3.3) | any |
| `offerings` | `GET /offerings?teacherId=` (active ones only for other callers) | any |
| `setupMissing` | `GET /me/teacher/setup-missing` | T |
| `addOffering`/`updateOffering` | `POST /me/offerings`, `PUT /me/offerings/:id` | T |
| `setOfferingPaused`/`offeringImpact` | `POST /me/offerings/:id/pause {paused}`, `GET /me/offerings/:id/impact` | T |
| `repricePlans` | `POST /me/offerings/:id/reprice {price,effectiveFrom}` | T |
| `setPlaces`/`setSchedule`/`setProfile` | `PUT /me/places`, `PUT /me/schedule`, `PUT /me/profile` | T |
| `previewHoliday`/`addHoliday`/`removeHoliday` | `POST /me/holidays/preview`, `POST /me/holidays`, `DELETE /me/holidays/:date?startMin=` | T |
| `outsideHours` | `POST /me/schedule/outside-hours {windows}` | T |
| **availability** `freeSlots` | `GET /teachers/:id/free-slots?durationMin&studentId` | Fam (own studentId), T (self) |
| *new* `firstFree` | `POST /availability/first-free {studentId, items:[{teacherId,durationMin}]}` → `{[teacherId]: Instant\|null}` | Fam |
| **students** `mine`/`byGuardian`/`archived`/`get` | `GET /students/mine`, `GET /students?archived=1`, `GET /students/:id` | Fam; T only through `teacher_students` (teacher view) |
| `homeArea` | `GET /me/home-area` | G |
| `add`/`update` | `POST /students`, `PUT /students/:id` | G |
| `archiveCheck`/`archive`/`restore` | `GET /students/:id/archive-check`, `POST /students/:id/archive`, `POST /students/:id/restore` | G |
| `me` | `GET /me/student` | S |
| `requestGuardian` | `POST /me/guardian-link {guardianPhone}` | S |
| `linksWaiting`/`acceptLink` | `GET /guardian-links/waiting`, `POST /guardian-links/:code/accept` | G (phone must match the link) |
| **invites** `add`/`forTeacher` | `POST /invites`, `GET /invites` | T |
| `open` | `GET /invites/:code` → child first name, grade, teacher card | P, 30 per hour per IP; the code is unguessable |
| `join`/`waitingFor` | `POST /invites/:code/join`, `GET /invites/waiting` | G |
| `pending` | not implemented (mockup demo only) | — |
| **lessons** `byTeacher`/`byStudent`/`get` | `GET /lessons?from&to` (T: own), `GET /lessons?studentId=` (Fam, T if linked), `GET /lessons/:id` | T, Fam |
| `activePlanStudents` | `GET /me/active-plan-students`; for other teachers, replaced by `isFull` on `/teachers` | T |
| `record` | `POST /lessons/:id/record {status}` → `Charge` | T (owner) |
| `previewCancel`/`cancelByFamily` | `GET /lessons/:id/cancel-preview`, `POST /lessons/:id/cancel` | Fam |
| `correct` | `POST /lessons/:id/correct {status,reason}` | T |
| **trials** `forStudents`/`forTeacher` | `GET /trials?studentIds=`, `GET /trials?mine=1` (teacher: never held ones) | Fam, T |
| `send` | `POST /trials {studentId,offeringId,mode,start,message?}` | Fam |
| `accept`/`counter`/`decline` | `POST /trials/:id/accept`, `/counter {options}`, `/decline {reason}` | T |
| `choose`/`declineCounter`/`withdraw` | `POST /trials/:id/choose {option}`, `/decline-counter`, `/withdraw` | Fam |
| `guardianApprove`/`guardianDecline` | `POST /trials/:id/guardian-approve`, `/guardian-decline` | G (linked) |
| **plans** `forTeacher`/`forStudents`/`get` | `GET /plans?mine=1`, `GET /plans?studentIds=`, `GET /plans/:id` | T, Fam |
| `preview`/`offer` | `POST /plans/preview`, `POST /plans` | T |
| `accept`/`decline` | `POST /plans/:id/accept`, `/decline` | Fam (`guardian_must_accept` per policy) |
| `previewPrice`/`changePrice` | `POST /plans/:id/price/preview`, `POST /plans/:id/price` | T |
| `pause`/`end` | `POST /plans/:id/pause {from,to}`, `POST /plans/:id/end` | T or Fam |
| **ledger** `forPair` | `GET /ledger/pair?teacherId&studentId` | that T, or Fam |
| `pairsForStudents`/`pairsForTeacher` | `GET /ledger/pairs?studentIds=`, `GET /ledger/pairs?mine=1` | Fam, T |
| `logPayment` | `POST /ledger/payments {teacherId,studentId,amount,method,lessonId?}` | T (confirmed) or Fam (pending) |
| `confirm`/`reject`/`uphold`/`reverse` | `POST /ledger/entries/:id/confirm`, `/reject {reason}`, `/uphold`, `/reverse {reason}` | T |
| `withdraw`/`dispute` | `POST /ledger/entries/:id/withdraw`, `/dispute` | Fam |
| `income` | `GET /me/income?month=YYYY-MM` | T |
| **notes** `forStudent`/`forLesson`/`save` | `GET /notes?studentId=`, `GET /lessons/:id/note`, `PUT /lessons/:id/note` | Fam and T (read); T (write) |
| **platform** `policy`/`setPolicy` | `GET /platform/policy`, `PUT /platform/policy` | any / A (audited) |
| **account** `me`/`rename`/`setPrefs` | `GET /me/account`, `PATCH /me/account {name}`, `PUT /me/account/prefs` | G, S |
| `deletionImpact`/`deleteAccount` | `GET /me/account/deletion-impact`, `DELETE /me/account` | G, S |
| **notices** `mine`/`unread`/`markSeen` | `GET /me/notices` (50), `GET /me/notices/unread`, `POST /me/notices/seen` | any |
| **reviews** | `GET /teachers/:id/reviews`, `GET /teachers/:id/reviews/mine`, `GET /teachers/:id/reviews/can`, `GET /me/reviews/pending`, `PUT /teachers/:id/reviews/mine` | P (read), Fam (write) |
| **assistant** `teacher`/`search` | `POST /assistant/teacher {text}`, `POST /assistant/search {text}` | T / Fam |
| push token | `PUT /me/push-token {token,platform}` | any |

### 3.3 Swapping memory repos for HTTP repos without changing screens

- Add `apps/mobile/src/data/http/*`. Each file implements one interface from `repositories.ts` with `fetchJson` plus a schema from `packages/contracts`.
- `provider.tsx` picks with `createRepositories(process.env.EXPO_PUBLIC_DATA)`, which is `memory` (demo and e2e) or `http`.
- The provider depends on `store.subscribe/getVersion` and `store.state.now/session`. The HTTP side provides a `ClientStore` with the same shape:
  - `version` bumps after every successful write and every outbox flush;
  - `now` ticks every minute;
  - `session` comes from secure storage.

  So `useQuery`, `useDemo` and the screens stay as they are. `DemoRepository.advance/reset` do nothing in HTTP mode, and the demo panel is hidden in production builds.
- **Small interface changes needed.** They are listed so nobody is surprised.
  1. Add `availability.firstFree` and use it in `useTeacherSearch`. This changes one hook, not a screen.
  2. Use `isFull` from `/teachers` instead of `lessons.activePlanStudents(otherTeacher)` in search.
  3. A `SyncRepository { pending(): number }` for the "لم يُرسل بعد" banner that PRD 16.13 already requires.
  4. Add `student_busy` to `TrialActionError`.
  5. Add `limit_reached` to `AssistantError`.
  6. `Teacher.phone` may be `""`, and the call button hides on empty.

---

## 4. AI path (PRD §22)

```
phone: text field (keyboard mic for voice) → maskNames(text, roster) + maskPhones → POST /assistant/teacher {text}
api:   auth(T) → cost/rate check → server mask backstop → IntentParser port → provider (4s timeout)
       → JSON → Zod (contracts/intent.ts) → unmask backstop tokens → ai_usage row → 200 {intents}
phone: unmaskTeacherIntents(names) → resolveIntents (domain, local roster) → card → "ثبّت"
       → each action through lessons.record / ledger.logPayment / notes.save (outbox, idempotent)
```

### 4.1 Answers to the 7 questions in PRD §22.4

1. **Where names are masked, and how they come back without being stored.** Masking **stays on the phone** (confirmed).
   - The roster is already on the device. The `names` map lives only in the JS memory of that one call and is never sent or persisted.
   - Unmasking happens on the phone with `unmaskTeacherIntents` and `unmaskSearchIntent`.
   - **Added: a server backstop.** Before calling the provider, the API runs the same `maskNames` against the caller's own roster (the teacher's `teacher_students` names, or the guardian's children). An old app build or a bug therefore still cannot send a known name. The phone already took the token letter "S" when it applied, so the server uses whatever free letter `tokenLetter` picks.
   - The server unmasks its own tokens in the reply before returning it. Its map lives only for the request, and the masked or raw text is never written to logs. Request bodies of `/assistant/*` are excluded from Sentry and access logs.
   - **Added: a new domain rule `maskPhones`.** Anything shaped like a Syrian number (`09\d{8}`, `+963…`) becomes `P1`. Today `mask.ts` masks only names, but PRD §22.3 #3 also forbids numbers.
2. **Speech-to-text: phone or server.** **Neither in v1. Use the keyboard's own voice typing** (Gboard's mic) in the assistant's text field.
   - Server-side STT would send raw audio, which cannot be masked, to a provider. That breaks §22.3 #3 for any sentence with a student's name.
   - The cost to us is $0. Audio never touches our code or servers (§22.3 #4 holds trivially).
   - Rough cost per 1,000 commands: keyboard $0; on-device OS recognizer $0; server STT about $1 (about 9 seconds of audio each at about $0.006 a minute; **price UNVERIFIED**).
   - Revisit with an in-app mic button using Android's on-device recognizer if teachers don't find the keyboard mic. That still sends no audio to us.
3. **Do providers serve users in Syria?** **UNVERIFIED.** Nothing in the repo confirms any provider's terms. Calls leave from our VPS, but terms may still forbid serving users in sanctioned countries.
   - This blocks choosing a provider (founder and legal).
   - The design survives a "no": the assistant is behind a feature flag, and every action has a manual screen.
4. **Monthly cost cap per teacher.**
   - Proposed cap: **$0.25 per teacher per month** (5% of $5), plus **30 calls an hour** per account and a global monthly kill-switch (`AI_MONTHLY_BUDGET_USD`).
   - Rough cost per call: about 700 input and 80 output tokens on a small model, which is about $0.0001–0.0004 (**price UNVERIFIED**). That is roughly 600 to 2,500 commands a month, far above about 30 lessons a week.
   - **Enforced on the server only**, in `AssistantService` before the provider call. A single indexed query on `ai_usage` sums `cost_micro_usd` for the current Damascus month, and the call is refused with `429 {error:"limit_reached"}`.
   - The cap amount, and whether free-tier teachers get the assistant, is a founder decision (§22.5).
5. **What the usage log stores, and for how long.** See §4.6. It holds no names, no student ids, no phone numbers, and no audio. Rows are kept 12 months for cost reports. `masked_text` is **off by default** (null) until the founder decides. If turned on, it is kept 30 days and then nulled by the nightly job. Reason: a name that is on no roster stays in the text unmasked, so the text can still hold a minor's name.
6. **Offline: queue the sentence or open the normal screen.** **Open the normal screen.** A sentence queued for later loses its moment, because the card needs the teacher present to confirm.
   - The client times out at 5 seconds (§22.3 #9) and shows "تعذّر الفهم الآن" with a button to the manual screen. The sentence text is kept in the field.
   - Writes made from the card after "ثبّت" use the normal offline outbox (§5).
7. **Several actions in one sentence: one transaction, or each on its own with a report.** **Each on its own, in order, with a failure report** (this keeps the mockup's behaviour).
   - Each action is an ordinary, idempotent command on its own endpoint, so it can sit in the offline outbox.
   - One rejected attendance (`already_recorded`) must not throw away a valid payment.
   - The card already lists what will and won't be written.
   - Order is kept (record before note). A note whose record failed fails with `not_done` and is listed.
   - A wrong payment is undone from the success message with `reverse` and reason "تصحيح من المساعد" (§22.3 #8).

### 4.2 One provider behind a port

- `apps/api/src/assistant/intent-parser.port.ts` defines `IntentParser { teacher(text): Promise<unknown>; search(text): Promise<unknown> }`.
- There is one adapter, chosen by the 50-sentence Levantine fixture benchmark (accuracy ≥ 90%, cost per 1,000 calls, p95 latency).
- No `AiRouter` (stakeholder cut it). Revisit if the provider has more than 1% failed calls over a week, or if teachers depend on it daily.

### 4.3 Validating the model's JSON with Zod

- `packages/contracts/src/intent.ts` defines `teacherIntentsSchema = z.array(z.discriminatedUnion("kind", [...]).strict()).min(1).max(8)`.
- Strings are capped (`name` ≤ 40, `covered`/`homework` ≤ 500, `amountText` ≤ 40). `outcome` is `z.enum(["done","student_absent"])`. `id` is **stripped**: the model must never pin a student.
- If the parse fails, the call returns `not_understood` and is logged as `outcome='invalid_json'`. There is no retry, because a retry doubles the cost.
- `searchIntentSchema` follows the same pattern.

### 4.4 Permissions

The assistant has no special powers. It returns intents only, and every write goes through the normal routes and checks. `/assistant/search` is open to minors, but booking still follows §20.

### 4.5 Feature flag

`platform_settings.assistant = {teacher: bool, search: bool}`. The founder still has to decide whether real AI search ships in v1 (§22.5).

### 4.6 `ai_usage` table

| Column | Notes |
|---|---|
| `account_id` | the teacher or family account (needed for the cap) |
| `role` | `teacher`, `guardian` or `student` (not linked to any student record) |
| `kind` | `teacher` or `search` |
| `at` | — |
| `model` | — |
| `input_tokens`, `output_tokens` | — |
| `cost_micro_usd int` | — |
| `latency_ms` | — |
| `outcome` | `ok`, `not_understood`, `invalid_json`, `provider_error`, `timeout`, `limit_reached` |
| `intent_kinds text[]` | — |
| `masked_hits smallint` | how many tokens the server backstop added; above 0 means a client bug, so alert |
| `masked_text text null` | off by default (§4.1 #5) |

---

## 5. Offline and weak network

**Scope.** Teacher writes that must work offline: `lessons.record`, `ledger.logPayment`, `notes.save`, and the same three from the assistant card. Everything else needs the network and shows "لا يوجد اتصال" without losing the input (PRD 16.13).

**Client outbox** (`apps/mobile/src/data/http/outbox.ts`):
- Commands are stored as `{key: uuid, route, body, createdAt, attempts, state}` in persistent device storage. Expo's storage API must be checked against the SDK docs when this is built.
- A command gets its `key` **when the teacher taps**, and the same key is reused for every retry.
- Commands are sent **in order** (FIFO per device). A dependent note waits for its record.
- Retries back off 2s, 4s, … up to 5 minutes, and also on reconnect and app foreground.
- While a command is queued, the repo returns `ok(...)` with a **provisional** value computed by the same domain function (`chargeEntryFor` with the cached lesson and policy). "يومي" updates at once, the banner shows "لم يُرسل بعد (n)", and the server's answer replaces the provisional value.
- **Reads offline:** the last responses for "يومي", students and pair ledgers are persisted and shown with "آخر تحديث …" (core.md "بدون نت").

**Server idempotency:**
- Middleware inserts `(account_id, key)` into `idempotent_requests` **inside the same transaction** as the write.
- On a unique conflict it returns the stored status and body. If the same key comes with a different `request_hash`, it returns `409 {error:"idempotency_mismatch"}`.
- So a retried `record` returns the original `Charge`, never `already_recorded`, and never charges twice. A retried payment never creates a second row.

**Conflicts.** There is no automatic merging: the server wins and the outbox reports.

| Case | Result |
|---|---|
| Teacher records offline, family cancelled online first | `409 already_recorded` → item marked failed: "لم يُسجَّل: ألغت العائلة الحصة" |
| Two devices record the same lesson | the second gets `already_recorded`, and nothing is charged twice (lesson row lock) |
| Payment offline | append-only, so there is no conflict. A duplicate of a family's pending payment is handled by the teacher's `reject` |
| Note saved twice | `PUT` per lesson: last write wins (only the teacher writes notes) |

**Timestamps:** the server's `now` is used for ledger `at` and status checks. `canRecord` needs `start ≤ now`, and the server's clock is always later than the tap.

---

## 6. Bottlenecks and failure points

| # | Point | Expected load | Risk | Simplest fix |
|---|---|---|---|---|
| 1 | Search calls `freeSlots` for **each** matching offering | 120 teachers, a few hundred searches a day | up to about 100 HTTP calls on 3G (N+1) | `POST /availability/first-free` computes all of them in 3 queries: windows and exceptions for the ids, lessons of those teachers in the next 28 days, and the child's lessons |
| 2 | Many screens call `teachers.list()` just for names | every screen load | chatty, repeated about 30 KB payload | HTTP repo memoises `/teachers` for 5 minutes with ETag/304 |
| 3 | Double charge on retry or double tap | tens of records an hour | duplicate ledger lines | Idempotency-Key, `FOR UPDATE` on the lesson, `canRecord` |
| 4 | Two accepts at the same time (same teacher or same child) | rare, but in the PRD's acceptance criteria | overlapping lessons, gap broken | `pg_advisory_xact_lock(hashtext(teacher_id))` plus a domain re-check, then both exclusion constraints (ADR-H6) |
| 5 | Open-request limit (5) under concurrent sends | rare | a 6th request gets in | `SELECT … FOR UPDATE` on the `students` row before counting |
| 6 | Horizon job (28 days ahead) | about 300 plans × about 8 lessons a night | half-written runs, duplicates | one transaction per plan, `UNIQUE (plan_id, starts_at)` + `ON CONFLICT DO NOTHING`, rerun-safe; also runs on accept |
| 7 | Deadlines, reminders, "awaiting record" | sweep every 15 minutes | missed or doubled notices | partial indexes on `closes_at` and `ends_at WHERE status='scheduled'`; each reminder writes `notices` with unique `(to_account_id, key, params->>'ref')` |
| 8 | Push (FCM) and SMS reaching Syria | about 5k pushes a day | **UNVERIFIED** (PRD 17.5 #2); silent loss | in-app `notices` is the source of truth; outbox retries 5 times then gives up; OTP SMS gateway is a port with one adapter |
| 9 | OTP abuse (SMS cost) | sign-ups | bill spike | 3 per 10 minutes per number, 20 per hour per IP, code hashed, 5 attempts per code |
| 10 | Unbounded lists | per teacher | slow pages after a year | `/lessons` needs `from` and `to` (at most 62 days); notices 50; pair ledger is about 100 lines a year (capped at 1,000, revisit if hit) |
| 11 | Wrong timezone | everywhere | lessons an hour or a day off | DB `timezone=UTC`; `LocalDate` only through `domain/time/damascus`; a test where the device timezone ≠ Damascus |
| 12 | AI provider slow or down | ≤ about 2k calls a day | stuck card | 4s server and 5s client timeouts → manual screen; kill-switch flag |
| 13 | One VPS fails | — | downtime, data loss | accept 99.5%; daily `pg_dump` kept 30 days off-site, plus a monthly restore drill (core.md) |
| 14 | Notices table grows | about 3k accounts × about 3 a day ≈ 3M rows a year | slow inbox | index `(to_account_id, seq desc)` + 180-day purge |

**Rejected because they only pay off at 10x:**
- read replicas and a Redis cache (revisit when p95 > 300 ms on reads);
- a search engine (revisit above about 2,000 teachers);
- stored balances or projections (revisit when a pair has more than 20k rows);
- microservices or a message broker;
- a multi-provider AI router;
- Row Level Security for ownership (ADR-H4).

---

## 7. Decisions (ADRs)

**ADR-H1: A modular monolith on the ADR-0002 stack.**
- Context: about 5 writes a second, a 2-person team.
- Options: NestJS monolith; services split by module.
- Decision: one NestJS app (`apps/api`) with one module per repository group. Each module has a controller, a service that calls `@hessa/domain`, and a Drizzle repository. Postgres 16, Docker Compose on one VPS.
- Consequences: easy to run and debug. If the API is ever split, it splits along the module boundaries.

**ADR-H2: Drizzle, not Prisma** (ADR-0002 left this open).
- Context: we need exclusion constraints, triggers, partial unique indexes and advisory locks.
- Decision: Drizzle, with plain SQL migrations committed.
- Consequences: Prisma would need hand-written migrations for half our constraints, and its schema couldn't show them. Drizzle's types are a little more manual.

**ADR-H3: No Redis or BullMQ in v1** (a deviation from ADR-0002; **needs founder OK**).
- Context: the jobs are a nightly horizon run, a 15-minute sweep, and push and SMS sends at a few per minute.
- Options: BullMQ plus Redis; Postgres `outbox` plus `@nestjs/schedule` cron that takes `pg_try_advisory_lock` so only one runner works.
- Decision: Postgres. That is one fewer service, and it is transactional with the write (no lost or phantom notifications).
- Consequences: a `JobRunner` port, so BullMQ can drop in. Revisit at 2 or more API instances, or when delayed jobs exceed about 50 a second.

**ADR-H4: Authorization in one `access` module, plus a structural absence of the minor's phone.** No RLS in v1.
- Context: core.md lists RLS for multi-tenant isolation (C-02), but Hessa has no organisations in v1.
- Decision: `access.ts` has the only ownership checks (`actsForStudent`, `teacherTeaches` via `teacher_students`, `familySide`), and every service calls them. Phones can't leak because they aren't in the student rows (§2.3).
- Consequences: simpler pooling and debugging. Each route needs an access test, and CI runs a test matrix over every route. Revisit when organisations (institutes) arrive.

**ADR-H5: An append-only ledger enforced in the database; balance from domain `summarize()`.** See §2.4.
- Options: an immutable table plus a status-events table; a trigger-guarded status column.
- Decision: the trigger. It mirrors the domain's `LedgerEntry.status` one to one, with 4 allowed transitions.
- Consequences: one SQL trigger to test. Corrections are always a new row.

**ADR-H6: No overlaps through exclusion constraints; the gap through a per-teacher advisory lock.**
- The database can't express "gap widened on both sides" with a per-teacher value cheaply.
- Decision: the domain checks the gap inside a transaction holding `pg_advisory_xact_lock` for the teacher (PRD 17.3). Overlaps for the teacher and the child are guaranteed by the database even across teachers.
- Consequences: a cross-teacher clash for the same child surfaces as `student_busy`.

**ADR-H7: Client outbox plus a server idempotency table** (§5).
- Options: client-generated entity ids; a generic Idempotency-Key.
- Decision: the generic key, because one mechanism covers record, payment and note, and it returns the original response.
- Consequences: a 14-day table purge; the app needs a sync banner.

**ADR-H8: The AI path** (§4).
- Decisions: mask on the phone with a server backstop; one provider port; no audio anywhere (keyboard dictation); Zod-strict intents; the cost cap on the server; actions run one by one.
- Consequences: voice depends on the teacher's keyboard. Revisit with an on-device recognizer after 5 teacher interviews.

**ADR-H9: Domain error codes over HTTP; the HTTP repos implement the existing interfaces** (§3.3).
- Consequence: screens and `errorText()` don't change, and the contract tests run the same repo test suites against both memory and HTTP.

**ADR-H10: Search runs on the phone over the full teacher list** (as in the mockup), with one batch call for first free slots.
- Context: 120 teachers.
- Consequences: filters and ranking stay in `domain/search`. Revisit above about 1,000 teachers or a payload over 200 KB.

---

## 8. Slice plan

Each slice is one or more small PRs. The number after each title is the strategy filter it serves: 1 teacher effort, 2 parent trust, 3 repeat matching. Every slice ships with migrations, domain-backed services, access tests and the HTTP repo for its interfaces, and runs the **existing memory repo test suites against the HTTP repos** (shared contract tests).

| # | Slice | Filter | Done when |
|---|---|---|---|
| B0 | `apps/api` skeleton, Docker Compose (api + postgres), Drizzle and the first migration (extensions, `audit_log`, `idempotent_requests`), `packages/contracts`, error mapping, `fetchJson` + `ClientStore` + env switch, CI | enabler for B1, reviewed with it | `/health`; contract test harness runs one memory suite against HTTP |
| B1 | Auth: OTP (SMS port + a console adapter for dev + a store-review test number), accounts, refresh tokens, catalog | 1 (teacher can sign in) | `auth-repo.test.ts` passes over HTTP |
| B2 | Teacher setup: offerings, places, schedule, profile, holidays, `free-slots` | 1 | `teacher-repo` and `offering-actions` tests pass |
| B3 | Invites + guardians + students + `access` module + `teacher_students` + **minor-phone and guardian-superset tests** | 2, 3 (§19.4 entry) | `invite-repo` and `student-repo` tests pass; leak tests pass |
| B4 | Plans offer/accept/price/pause/end + lessons table with exclusion constraints + horizon job | 1 | `plan-repo` tests pass; the nightly job is rerun-safe |
| B5a | Lesson record/cancel/correct + charges + the `ledger_guard` trigger + idempotency middleware | 1, 2 | PRD 17.7 #9 to #12 pass over HTTP; DELETE and UPDATE of amount are refused |
| B5b | Payments: log, confirm, reject, withdraw, reverse, dispute, uphold, income | 2 | `ledger-repo` and `income` tests pass |
| B5c | Mobile outbox + sync banner + cached reads for "يومي" | 1 | airplane-mode e2e: record, pay and note, reconnect, exactly one charge |
| B6 | Notes | 2 | the guardian sees every note from a minor's teacher (test) |
| B7 | Notices + push outbox + 15-minute sweep (reminders, deadlines, awaiting record) | 2 | `notices.test.ts` passes; FCM reachability in Syria checked on a real device |
| B8 | Student accounts, guardian links, `platform_settings` policy, deletion (§21) | 2 | `guardian-link`, `student-booking` and `account-repo` tests pass; PRD 17.7 #8 passes over the API |
| B9 | Trials full lifecycle + `first-free` batch + `isFull` + search wiring | 3 | PRD 17.7 #1 to #7 pass, including the same-second double accept |
| B10 | Reviews | 3 | `reviews.test.ts` passes |
| B11 | Assistant: port, provider adapter (after the benchmark), Zod, server mask backstop, `maskPhones`, cost cap, `ai_usage`, flag | 1 | §22.3 #1 to #11; a test that an outgoing provider payload holds no roster name or phone |

B5a, B5b and B5c are the heart of habits 1 and 2, so they come right after the data they need (B3 and B4). Search and trials (B9) come later, as strategy §6.3 says. The admin web (verification queue, suspensions) is out of this document (§21); it needs its own short design before launch.

---

## 9. Not verified, or waiting for a founder decision

1. **Do the AI providers' terms allow serving users in Syria?** UNVERIFIED. This blocks B11's provider choice.
2. **Do FCM push and an SMS gateway work for Syrian numbers?** UNVERIFIED (PRD 17.5 #1 and #2). No gateway is named in the repo. B1 needs an SMS provider choice.
3. **Teacher's phone shown to a minor after confirmation** (§2.3.3): proposal is to hide it from a minor with a linked guardian. Founder decision.
4. **ADR-H3: drop Redis and BullMQ from ADR-0002 for v1.** Founder decision.
5. **ADR-H4: no RLS in v1**, which differs from core.md's platform line. Founder decision.
6. **AI cost cap** ($0.25 per teacher per month proposed) and **whether free-tier teachers get the assistant** (§22.5).
7. **Keeping `masked_text`:** off by default; 30 days if turned on (§22.5).
8. **Real AI search in v1** (§22.5). It is behind a flag either way.
9. **Keyboard dictation instead of an in-app mic** (ADR-H8). Check it in the 5 teacher interviews.
10. **What stays after a guardian deletes their account:** the child's name stays in the teacher's records (ledger and notes); the account's phone and name are cleared. Privacy and legal wording is needed.
11. **Model prices and token estimates in §4.1:** UNVERIFIED. They need re-measuring with the 50-sentence benchmark.
12. **Mockup items not yet built,** which B5 and B11 must add: §22.3 #8 (undo a payment from the success message) and #11 (assistant analytics events).
13. **The offline storage API in the Expo SDK in use:** not checked against the versioned docs (apps/mobile/AGENTS.md requires that before coding B5c).
14. **`docs/architecture.md` does not exist in the repo.** This document is the first architecture document.

