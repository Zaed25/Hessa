# Transforming Hessa into the leading teacher-ecosystem app: final strategy report

**Barada Labs · Final · 10 December 2026 · for founder decision**

---

## ملخص تنفيذي

تبحث هذه الدراسة في كيفية تحويل «حصّة» إلى المنصة التي يعتمد عليها المدرّس الخصوصي في سوريا في عمله اليومي. وتدل التجارب العالمية الناجحة والفاشلة على أن الاتجاه الذي اختاره المؤسس صحيح، وهو أن تكون «حصّة» مكتبَ الأستاذ ودفترَ العائلة مع سوق ملحق بها، لا تطبيقَ وساطة يأخذ عمولة على كل حصة.

تقوم التوصيات على خمس نقاط:

أولاً، لا عمولة أبداً. فالمنصات التي فرضت رسوماً على الحصص المتكررة دفعت المعلمين والأسر إلى تجاوزها والتعامل المباشر.

ثانياً، قناة التواصل مع الأهل هي أثمن ما تملكه «حصّة». فقد أثبتت تجارب محكّمة أن رسائل قصيرة منتظمة من المعلم إلى الأهل تحسّن الحضور وتقلّل الرسوب. لذلك نقترح ملاحظة من حقلين بعد كل حصة تظهر لوليّ الأمر فوراً، وتقريراً شهرياً يُبنى من قالب ثابت دون أي استخدام للذكاء الاصطناعي.

ثالثاً، لا تتولى «حصّة» نقل المال أبداً. دورها أن تسجّله وتطالب به بلطف، وأن تعرض رقم محفظة المعلم نفسه، وذلك احتراماً لقرار مصرف سوريا المركزي رقم ١١٢٤.

رابعاً، يُحصَّل الاشتراك عبر باقات مسبقة الدفع لكل فصل دراسي، إما بتحويل عبر «شام كاش» برقم مرجعي، وإما برموز رقمية يبيعها معلمون سفراء، ودون تجديد تلقائي.

خامساً، يأتي الذكاء الاصطناعي بعد أن تترسّخ العادات الثلاث لا قبلها. ولا يصل إلى أي مزوّد اسمُ قاصر ولا عمله ولا سجلّه.

وتنبّه الدراسة إلى ثلاثة قيود واقعية:
- عائدات الاشتراكات وحدها لا تغطي كلفة الاستوديو قبل أن يبلغ عدد المعلمين عدة آلاف.
- نطاق الأشهر الثلاثة الأولى يجب أن يقتصر على العادات الثلاث والتحصيل اليدوي.
- الإطلاق قبل امتحانات ٢٠٢٧ مشروط بجاهزية الخادم في منتصف كانون الثاني. فإن تأخر، فالأجدى استهداف العام الدراسي ٢٠٢٧-٢٠٢٨.

وتختم الدراسة بقائمة قرارات تنتظر المؤسس، أبرزها:
- إبقاء الحد المجاني على ثلاثة طلاب حتى تثبت التجربة خلاف ذلك.
- البتّ في مجموعات التمارين التي يملكها المعلم، لأنها تغيّر نطاق الإصدار الأول.
- اشتراط ربط وليّ الأمر لكل قاصر في أي ميزة جديدة.
- تحديد الكيان القانوني ومسار تحويل الإيرادات إلى عملة الدفع للموردين.

---

## Top 10 moves, ranked

**Compass filter numbers** (strategy §4): **1** = reduces teacher effort · **2** = builds parent trust · **3** = creates repeat matching · **B** = the business exception ("هي البزنس كلو"). It sits outside the filter and is labelled as such. **Effort:** S is under 2 weeks for the studio, M is 2-6 weeks, L is more than 6 weeks or needs ongoing operations work.

| Rank | Move | Expected impact | Effort | Filter |
|---|---|---|---|---|
| 1 | **Ship the B-slice backend with an offline outbox, and a tap-first "My day"** (attendance and payment in two taps, append-only, synced later). This is the prerequisite for everything else. | Very high. Habit 1 cannot exist without it. | L | 1 |
| 2 | **Two-field lesson note** ("شو أخدنا / الواجب") that the linked guardian sees immediately, delivered by push or by a share-sheet web link. No SMS per note. | Very high. Strongest causal evidence in the dossier [17][18][19]. | S-M | 2 |
| 3 | **"ذكّرهن" reminder plus a no-login statement link plus a "how to pay" line with the teacher's own wallet number** | High. Removes the most embarrassing part of tutoring [51]. | S | 1, 2 |
| 4 | **Prepaid term passes** (Term 1 · Term 2 · Summer), collected **manually**: Sham Cash with a reference, or digital codes sold by ambassadors. No auto-renewal. | High. Answers the open question in strategy §3 and cuts collection events to 2-3 a year [57]. | S to build, M to run | B |
| 5 | **10-15 ambassador teachers and a 20-minute in-person onboarding**, using paste-a-list import parsed on the device with no AI | High. Supply and activation are the launch bottleneck [79][82]. | M (operations) | 1, 3 |
| 6 | **Trust policies:** free export for everyone, a public 90-day no-surprise-shutdown commitment, and the PRD §16.12 downgrade rule restated in the terms | Medium-high. Cheap insurance against the Edmodo failure [96]. | S | 2 |
| 7 | **Repeat-match entry points in "ولادي"** (another child, another subject, next year) | High over the long term. The defensible part of the marketplace. | M | 3 |
| 8 | **Deterministic monthly family report** built from the ledger and notes. The guardian shares it, showing the child's first name only. | High. Gives the stored, personal value Remind lacked [25]. | M | 2, 3 |
| 9 | **Voice "My day"**, shipped only behind the privacy gate (speech-to-text on the device or self-hosted) and the habit gate | High effort reduction once the habits exist. | L | 1 |
| 10 | **Exam-season mode:** ministry countdown, revision-batch template with capacity and waitlist, and notifications queued around shutdowns | Medium. Focuses demand at the peak. | M | 1, 3 |

**Not in the top 10, on purpose:**
- The teacher-owned practice-set generator. It changes PRD §2 and needs a founder decision plus pilot E7.
- The substitute circle. It runs as pilot E8 first.
- Any student-facing layer.
- "ظهور مميز".

---

## Read this first

This report synthesises 10 research streams and three adversarial reviews (Syria feasibility, strategy and safety, evidence check). It checks them against `docs/strategy.md`, `docs/prd.md` (§2, §14, §16.8, §16.12, §19, §20, §22), `docs/ai-plan.md` and `docs/system-design.md`.

- Inline [n] citations point to the consolidated list at the end.
- **INFERENCE** marks my own reasoning where no source says it directly.
- **Unverified** marks claims the team could not confirm. Several primary pages could not be opened, and the evidence review could not search live. Most 2026 facts about Syria are unverified for that reason and must be re-checked before anything is printed or signed.
- Vendor adoption numbers are self-reported.

> **Compass check (applies to every item below).** Every item must pass strategy §4: it reduces teacher effort, builds parent trust, or creates repeat matching. It must also name the screen it removes or merges. The three habits must ship and meet their gates **without AI** before the assistant goes live (strategy §6.1). No layer starts until the layer below meets its single gate metric. No input to any AI provider may contain a minor's name, the minor's own work, or stored records about a minor (note history, attendance, scores). The only permitted input is the teacher's current dictated sentence, after `maskNames`. Anything that would change PRD §2 (question bank, in-app payments, a student layer) is listed as a founder decision, not a recommendation.

---

## 1. Executive summary: the thesis in five bullets

1. **The strategy is to be the teacher's office, not the marketplace.** Across tutoring, home services and freelance platforms, a fee on repeat lessons fails: once a match becomes a relationship, both sides leave.
   - Homejoy is the clearest case [11][100]. Wyzant shows the cost of policing [4][5].
   - A natural experiment on a freelance marketplace found that features which raised trust also raised off-platform contracting [12].
   - The durable businesses own the record and the routine rather than the transaction: back-office tutor SaaS [13][14], ServiceTitan's system of record [45] (cited for the mechanism only; its customers are mid-size firms, not $5 solo tutors), and the shared cash ledgers of OkCredit and Khatabook [51][76].
   
   The founder already chose this position ("مكتب الأستاذ ودفتر العيلة، ومعهن سوق"). **This report deepens that position. It does not change direction.**

2. **The parent channel is the moat and the growth engine.** The strongest causal evidence in the dossier concerns short teacher-to-parent messages:
   - **Bergman and Chan:** automated texts to parents in West Virginia middle and high schools cut course failures by roughly 28% and raised attendance by roughly 12%, at about $63 for 32,000 texts [17].
   - **Kraft and Rogers:** in a summer credit-recovery programme, weekly one-sentence teacher messages cut dropout by 41% [18].
   - **Default enrolment:** when the school enrolled parents by default, more than 95% stayed enrolled, against about 1% under opt-in [19].
   - **ClassDojo** grew on teachers inviting their families, with no paid marketing. Its weekly growth rate and paying-family share are reported but unverified [22].
   
   Habit 3 is therefore the most valuable thing Hessa has. In the target state it is a **two-field note the linked guardian always sees**. The monthly report is a **deterministic template** filled from the ledger and notes, with no call to an AI model. AI only drafts the teacher's own dictated sentence, after `maskNames`.

3. **In a cash economy, own the record of the money and the request for it, not the flow of money.** Card-rail take rates do not exist in Syria. CBS Decision 1124 (August 2026, unverified) requires a licence for anyone who holds or moves third-party funds [53]. The pattern that transfers is OkCredit's "record, remind, then a payment link" [51]. Hessa never holds money. It makes the ledger the single source of truth both sides trust, and it points to the teacher's *own* wallet.

4. **Collect the subscription as prepaid term passes over two rails at first, not as a monthly auto-renewal.**
   - Canva's Fawry option in Egypt is prepaid only [57]. Households closer to M-Pesa agents gained most, so physical cash-in points matter [58].
   - Sham Cash already pays public-sector salaries [54] but has had liquidity freezes and an outage [55][56] (unverified).
   - The answer for the first year: Sham Cash with a reference code, reconciled by hand, plus **digital** codes sold by ambassador teachers.
   - Physical scratch cards, diaspora gifting and partner APIs come later, behind explicit gates.

5. **Grow in layers, and put AI and content only on top of the habits.** The evidence on what to avoid is as clear as the evidence on what works:
   - Free tools with no payer: Teachmint before its pivot [28][29], Kippa [78], Edmodo [96].
   - Answer banks that AI commoditises: Chegg [90].
   - Sales pressure on parents: Byju's [88][89].
   - Creator-income promises most sellers never see [30][31][33].
   
   AI stays draft-and-confirm help for the teacher. It is never student-facing in v1 and never receives minor data [16][35][91]. MENA exam-prep players have bought tools that reach teachers (Abwaab/Eduact [86], Noon/Almakhfi [87]; both 2026, unverified). That is long-term option value for Hessa, but it **changes PRD §2** and is presented as a founder decision.

**The honest economics.** At realistic conversion rates, subscriptions alone do not cover a 3-person studio until Hessa has roughly 1,300 paying teachers, which means several thousand teachers in total (§5.5). Hessa is a sound, focused product. Its sustainability needs either a long runway or a second payer (institutes, or exam content) in years 2-3.

---

## 2. What the winners did: a pattern library (14 patterns)

Each pattern gives the case, the mechanism, and what it means for Hessa. The analogies show the *shape* of a model. They do not prove that Syrian tutors will pay; experiments E4-E6 test that.

### P1. Charge for the tool or the lead, never for the repeat lesson
- **Case:**
  - Homejoy failed partly because customers rehired cleaners directly [11][100].
  - Wyzant's flat 25% fee led to bypass complaints and complaints about policing [4][5].
  - Gu & Zhu's natural experiment: trust-building features increased disintermediation [12].
  - Back-office tools TutorBird, Teachworks and Fons charge about $16-30 a month with no commission [13][14]. They serve Western tutors who invoice by card.
- **Mechanism:** After the match, the platform adds nothing to each further lesson. A fee on those lessons becomes a tax both sides avoid.
- **Hessa:** "Subscription, no commission" is permanent. "ضيف طالب" (§19.4) is a core feature, not a side door: every self-added student is one more ledger and one more family on the channel.

### P2. If you ever take a fee, charge only for demand you can prove you created
- **Case:**
  - Preply's commission falls as tutor hours grow, and it takes 100% of the trial lesson [1].
  - Fresha charges a one-off fee only on first-time marketplace clients [46]. Reviewers complain when the attribution is disputed [47].
  - italki's commission structure is reported to vary by package; unverified [9].
- **Hessa (INFERENCE):** Any future marketplace fee should apply only when attribution is provable: the family's first booking came through Hessa search *and* the trial happened. It should be a subscription credit or a flat fee, never a percentage. Families a teacher invited are never charged.

### P3. Policing bypass works only if you own the money or the classroom
- **Case:** MyTutor bans sharing contact details and frames this as safeguarding. That works because MyTutor runs the classroom and takes the payment [8].
- **Hessa:** Hessa owns neither, so it must win through usefulness.
  - Hiding a *minor's* phone number is a safety rule (§16.8, §20).
  - Adult phone numbers are shown after the first lesson **if both sides agree**, as PRD already states.
  - No anti-bypass rules.

### P4. The system of record creates lock-in teachers welcome
- **Case:**
  - The core of every tutor SaaS is the client list, attendance, invoices and notes [13][14].
  - ServiceTitan's gross retention stayed above 95% across ten quarters [45]. That illustrates the mechanism only. The relevant benchmark for Hessa is micro-business churn of about 3-9% a month [52].
  - Toast underwrites loans using its own payment data [44].
- **Mechanism:** Switching cost grows with every lesson recorded. Teachers accept it because it is accumulated value, not restriction.
- **Hessa:** The append-only ledger is the asset. Track **ledger-days per teacher** as the north-star input.

### P5. Digitise an existing paper ritual
- **Case:** Khatabook and OkCredit replaced the shopkeeper's *khata* notebook [76][51]. Khatabook claimed 10M monthly active users (self-reported) [76].
- **Hessa:** The ritual to replace is the tutor's notebook of who came and who owes what. Benchmark every entry against paper: under 10 seconds (the ai-plan target), whether it is a tap or, later, voice.

### P6. Let the app ask for the money, and deliver the request to someone who doesn't need the app
- **Case:** OkCredit reported about 250k WhatsApp reminders a day. Its team concluded that "reminders alone are not enough" and added payment links [51]. Reported figures of about 24M registered users against about 550k transacting daily [77] (unverified) show that downloads are not usage.
- **Hessa:** Habit 2 stays as the founder decided. The teacher taps "ذكّرهن", and the polite text is already written. The message opens a read-only statement link that needs no app and no login. It ends with a "how to pay" line showing the teacher's own wallet number.

### P7. Short, specific, default-visible parent messages change outcomes cheaply
- **Case:**
  - Bergman & Chan [17] and Kraft & Rogers [18]. In Kraft & Rogers, "what to improve" messages beat purely positive ones.
  - Default enrolment [19].
  - About 3 texts a week beat 1 or 5 in a trial of **parenting-tip texts for preschool literacy** [20]. This is an analogy, not evidence about lesson notes.
  - In Botswana, adding **live phone tutoring with the child** to SMS gave larger learning gains than SMS alone [21]. That says nothing about voice notes to parents.
- **Hessa:**
  - The note has two required fields: topic and homework. Anything else the teacher *says* aloud (an exit-ticket judgement, one thing to practise) is captured, but never required as a tap.
  - The note appears in the guardian's view **immediately**. Only *push notifications* are batched, to about 3 a week (a hypothesis to test, from [20]).
  - The teacher's own voice notes are offered because Syrians already use them heavily (ai-plan). Whether they beat text is tested in E2.

### P8. The teacher seeds the network, and the parent's stored, personal value brings them back
- **Case:**
  - ClassDojo is free for teachers, teachers invite families, and families pay for Plus. It was reported profitable soon after launching paid features; its share of paying families is reported but unverified [22][23].
  - Brightwheel puts billing inside the daily report parents already open [24].
  - Remind monetised only weakly, through district plans, and was absorbed by ParentSquare [25].
- **Hessa:** Notes and the shared ledger carry *stored, personal* value ("my child, my balance"), which Remind's message pipe lacked. The balance belongs on the monthly report or statement, not in a standalone dunning message.

### P9. Embed AI in the workflow as drafts a human confirms
- **Case:**
  - Brisk works inside Google Docs [41]. TheTeacher.AI works inside WhatsApp and reported about 87% less data use than web search [38].
  - Tutor CoPilot raised mastery by 4 points, and by 9 for weaker tutors, at about $20 per tutor per year [16]. That study involved **live online chat tutoring in the US**, so it does not transfer directly to in-person lessons.
  - Measured time savings are modest: the EEF ChatGPT trial cut lesson-planning time by about 31%, roughly 25 minutes a week [35]. Aila's reported 49 minutes is unverified [36]. Teachers *self-report* 5.9 hours a week [34].
- **Hessa:** "AI interprets, never executes" (ai-plan) is industry best practice. Promise "a note to parents in 15 seconds", not "hours saved".

### P10. Ground AI content in a vetted curriculum, and expect weaker quality in low-resource languages
- **Case:** Aila is grounded in the UK national curriculum [36]. Shiksha Copilot's lesson plans in Kannada needed edits 96% of the time [37].
- **Hessa:** Any exam-material generator needs:
  - a curated Syrian syllabus tree,
  - teacher review of every item,
  - numeric answers recomputed, not trusted.
  
  This is a gate, not a nice-to-have.

### P11. In exam-driven systems, exam prep is what gets paid for, and teachers are the channel to students
- **Case:**
  - Testbook, a test-series company in which Classplus bought a stake, earned more than Classplus's own tutor SaaS [27]. These are two companies, not two lines of one business.
  - Noon reportedly bought Almakhfi for Saudi exam prep [87]. Abwaab reportedly bought Eduact, software for independent teachers, "to reach more teachers" [86] (both unverified).
  - Syria's 2025 secondary exams are reported to have been largely multiple choice [95]. This needs verification **by subject** before anything is built on it.
- **Hessa (INFERENCE):** Exam material is a plausible *second* revenue line, sold through the teacher to families they already have. It changes PRD §2 and pulls toward Abwaab and Noon's model, so it sits with the founder, not on the roadmap by default.

### P12. Prepaid periods, several rails, and cash-in points close by
- **Case:**
  - Fawry runs a large cash network (a reported 166k+ points, unverified and possibly outdated). Canva's Fawry option is prepaid only [57].
  - Suri & Jack: households closer to M-Pesa agents gained most [58].
  - Iranian developers built local billing when global stores cut them off (reported; INFERENCE, with no primary source in the dossier).
- **Hessa:** Prepaid term passes with activation codes. Start with two rails (Sham Cash reference and digital codes from ambassadors). Do not depend on in-app purchase or on a single wallet.

### P13. Free for the solo professional, charge on growth, keep tiers few
- **Case:** Square offers a free individual plan and collapsed 18 add-ons into 3 plans [49]. Fresha is free for independents and charges per seat for teams (third-party sources). Micro-business SaaS churn runs about 3-9% a month (vendor benchmarks) [52].
- **Hessa:** Free up to a small cap of active students. One paid tier now, at most three later. Prepay by term or by year to beat micro-business churn.

### P14. Credible insiders recruit their peers, and in-person onboarding works only if it is policed
- **Case:**
  - ClassDojo Mentors [108] and Airbnb city ambassadors [82].
  - Google Pay India paid both sides of a referral only after the new user's first transaction [81].
  - A Guadalajara RCT (reported June 2026, unverified) found onboarding support raised merchants' adoption of digital payments [79]. Other research documents onboarding agents misusing merchants' phones and data [80].
- **Hessa:** 10-15 ambassador teachers onboard peers in person. They are **contracted resellers**, paid only for teachers still active after 30 days. The code of conduct forbids holding the teacher's phone, typing guardian numbers, or ever seeing a guardian number.

**Anti-patterns that confirm the library:**
- Byju's: sales pressure and parent loans, then regulators [88][89].
- Edmodo: 5 weeks' notice, then deletion, then a 2023 FTC order over shifting child-privacy liability onto teachers [96][97].
- Chegg: an answer bank commoditised by AI [90].
- Teachmint: millions of free tutors and little revenue until schools became the payer [28][29]. The 2026 revenue figure is unverified.
- Unacademy and Vedantu: pandemic demand that reversed [98][99].

---

## 3. The target ecosystem: a layered model

The layers are ordered by dependency. **Each layer has one gate metric, and a layer is built only when the one below it meets its gate.** Every feature names the screen it removes or merges (strategy §4: "إذا زاد شاشة بدون ما يشيل شي، بيتراجع").

### Layer 0. Core: the teacher's business OS (exists; deepen it)
- **Gate to unlock Layer 1 extensions:** ≥60% of teachers open "My day" on 3 or more days a week.
- **Jobs to be done:**
  - "Know who I teach today and record it in seconds."
  - "Know who owes me what."
  - "Bring my whole practice in."
- **Features:**
  - "My day" with **tap-first entry**: attendance and payment in two taps.
  - Recurring plans and generated lessons, availability, the append-only "الحساب", and income reports.
  - **Paste-a-list import:** the teacher pastes names and numbers, and the text is parsed **on the device with rules, never by an AI model**. On import no name is yet in any list, so `maskNames` could not protect it. Picking from contacts comes later.
  - Imported guardians **receive nothing** until the teacher shares the link through the share sheet (§19.6). Hessa never makes first contact with an imported number.
  - **Offline outbox.** Entries carry idempotency keys generated on the device. The server never edits by merging. Corrections happen only through a reversing entry (§19.2).
  - **Term or exam packages** are recorded on the plan or package object as a commitment ("باقة بكالوريا: ٢٤ حصة"). Only dues that have actually fallen due, and actual payments, are posted to the ledger.
- **Screens removed:** import replaces repeated single "ضيف طالب" forms. Tap entry keeps attendance and payment on the "My day" card, with no separate screen.
- **Habit:** Habit 1.
- **Why defensible:** A system of record whose switching cost grows with every lesson (P4). The real competitor is the paper notebook plus WhatsApp (INFERENCE).
- **Context:**
  - Power is intermittent and varies by neighbourhood. Recent reporting says supply has improved [69], so current hours need checking.
  - Exam-day internet shutdowns happened in past years [68]; whether they happen in 2026-27 needs checking.
  - Android has about 94-96% market share [71].
  
  Offline-first and Android-first are requirements either way.

### Layer 1. Trust and communication: the family's notebook
- **Gate to unlock Layer 2 extensions:** ≥50% of *app-installed or link-opening* guardians open a note each week.
- **Jobs to be done:** Parent: "Is my money well spent? Is my child progressing?" Teacher: "Look professional without writing essays."
- **Features:**
  - **Two-field lesson note** ("شو أخدنا / الواجب"), shown to the linked guardian immediately. Teacher voice notes are optional.
  - **Homework carry-over:** next lesson's "My day" shows the homework as done or not done, in one tap.
  - **Monthly family report** (NEXT), a **deterministic template** with no AI model: attendance, topics, homework rate, weeks to the exam. Balance appears in a separate, polite block.
    - It replaces the separate statement view.
    - Only the guardian can generate the shareable image or PDF. It shows the child's first name by default and carries the teacher's link, not the child's.
  - **Read receipts, for guardians only.** Receipts on a minor's own account would expose the minor's activity patterns to the teacher.
  - **Delivery ladder:**
    - push, for guardians with the app;
    - otherwise a web link sent from the teacher's share sheet;
    - SMS only for OTP and, for paying teachers, the monthly statement.
    
    No SMS per note: at 22 families × 3 a week, SMS alone could cost $2.6-8 per teacher a month against about $3.75 of revenue (SMS prices for Syrian carriers unverified). FCM reachability in Syria is also unverified (system-design). WhatsApp Business API stays out, as §19.6 decided [85].
- **Habit:** Habit 3, plus the guardian's weekly open.
- **Guardrails:**
  - No group chats [102].
  - Photos show the work and **never minors' faces**.
  - Every note is visible to the linked guardian (§16.8, tested). Visibility is never an experiment variable.
- **Why defensible:** The record is stored and personal, and causal evidence supports the format [17][18].

### Layer 2. Money: record, request, point to the teacher's wallet
- **Gate to unlock further money features:** ≥40% of reminders are followed by "paid" within 7 days.
- **Features:**
  - The Habit-2 reminder and a monthly statement.
  - A **"how to pay" line** with the teacher's own Sham Cash or Syriatel Cash number or QR. Hessa records the payment and never touches it.
  - **Instalment schedules** live on the package object. Only dues that have fallen due are posted.
  - Amounts shown in new SYP, with an optional helper for old SYP. Each entry can store an optional USD reference rate, without breaking append-only.
  - **Later:** a *licensed* e-money partner's collection API, where the partner holds the funds [53].
- **Note on unlinked minors:** payment prompts go only to guardians. Under the §20 "اختياري" setting, an unlinked minor's balance can never be reminded. That is one more argument for requiring a linked guardian (Decision D3).
- **Never build:** a Hessa wallet, float, lending, BNPL, or late fees Hessa invents [78][89].

### Layer 3. Teaching and content tools (AI)
- **Gate:** the three NOW gates hold *without* the assistant for 6 weeks.
- **Features, in order:**
  1. **Voice "My day" and voice note drafting** (AI-2, AI-2b). These ship only when:
     - speech recognition runs **on the device or on Hessa's own server**, because the ai-plan pipeline masks names only *after* speech-to-text, so a cloud speech provider would hear "سامي";
     - the Damascene-dialect benchmark passes;
     - the parse rate meets the ai-plan target (<10 s, 90% parsed correctly first time).
     
     Voice is online-only; offline entry stays tap-based. Until then, teachers may use their phone keyboard's own dictation. That happens under the user's own OS consent, outside Hessa's pipeline, and the founder should confirm it is acceptable (D5). **Screen removed:** the separate attendance, payment and note steps leave the daily path.
  2. **Teacher-owned practice sets for grade 9 and baccalaureate.** This **changes PRD §2** ("بنك أسئلة بالذكاء الصناعي… خارج النطاق") and is a founder decision (D2). If approved: a pilot with 15 teachers (E7), every item approved by the teacher, numbers recomputed, scope limited to subjects whose exams are verified as multiple choice [95]. **Screen removed: none, so it fails the screen budget unless it replaces an existing "prepare" step.** Treat it as a business exception if approved.
  3. **Later:** a teacher-owned, private past-paper shelf. The ministry's copyright on official papers is unverified.
- **Removed from the plan:** photo-of-homework marking. The content is the minor's own work, and cropping out faces and names does not change that.
- **Provider:** one provider behind the port in v1, with a manual-screen fallback (PRD §22.4). Gemini is reported reachable from Syria since September 2026 [43] (unverified). Khanmigo excludes Syria [42]. OpenAI access is unclear. Revisit a multi-provider `AiRouter` only once provider access is verified.

### Layer 4. The student's learning layer (post-v1; founder decision)
- **Status:** strategy §3 keeps the student side "خفيف". This layer creates a new safety surface and is **not recommended for v1**.
- **If approved later:**
  - Assigned MCQ practice with automatic re-sends of missed items after 2 and 7 days. Spaced retrieval shows g ≈ 0.74 in Latimier et al. [94].
  - A linked guardian is **required**.
  - For under-13s, practice is delivered through the guardian's view.
  - A per-student error list appears in the teacher's "My day".
- **Never:** an open AI tutor for students. Unrestricted GPT-4 lowered later exam scores by 17%; a guarded, hints-only version largely avoided the harm [91].

### Layer 5. Growth and reputation
- **Features:**
  - **"سجلّي" verified profile** (H-P4 link plus QR), computed from the ledger: lessons delivered, attendance reliability, share of lessons with a note.
    - Exportable as an image.
    - "Verified" status exists only live on Hessa: retention through value, not restriction (INFERENCE).
  - **Founding-teacher terms:** permanently 30% below the published price, and the first year free for ambassadors. Not a lifetime lock, because a fixed SYP price erodes under inflation.
  - **Specialisation tags**, including "Arabic (MSA) for returnee children" and "catch-up year". UNHCR reports about 1.67M returnees, with children the largest age group (unverified) [72][73].
- **Deferred, no evidence of effect:** habit badges and an anonymised neighbourhood price guide. Prices are reported to vary about 4x across Damascus [62].

### Layer 6. Community and professional life (least proven)
- **Pilot first (E8):** a substitute circle in one subject.
  - The guardian must consent for a minor's lesson.
  - A substitute lesson posts to **the substitute's own ledger with that family**. No teacher ever writes to another teacher's ledger.
- **Overflow referral:** the guardian receives a *suggestion*. No family data reaches the second teacher until the guardian books. The reward is subscription days.
- **Later:**
  - Moderated, adults-only circles, co-run with the admins of existing Telegram and Facebook teacher groups.
  - Guild benefits such as printing discounts.
- **Evidence status:** weak. The community research ran out of search budget, so this layer is mostly INFERENCE and is deliberately sequenced late.

### Layer 7. Marketplace, institutes and diaspora (attached, not core)
- **Marketplace:** Repeat matching from "ولادي" (another child, another subject, next year) is the defensible part (strategy §2). A two-way flywheel between tool and marketplace is plausible (INFERENCE; Mindbody's acquisition of ClassPass [48] shows only that the two merged).
- **Institutes:** Teachmint's revenue arrived only once schools paid [28][29]. Keep the `Organization` model ready (PRD §15.2). Price per seat [49]. Not before 1,000 retained individual teachers, and a legal check.
- **Diaspora:** Its near-term role is *paying* (gift passes), not online teaching. That is gated on Barada Labs having a foreign entity and written approval from a card processor (see §5.2).

---

## 4. The teacher's week in the target state (about 12 months out)

A composite narrative (INFERENCE). Ustaz Rami teaches baccalaureate physics in Mezzeh and Kafr Souseh: 22 families, 4 groups, evenings from 4 to 10. He also has a public-school job paid through Sham Cash.

**Sunday, 7:40.** Rami opens Hessa. "My day" shows six lessons. Two notes he wrote offline last night sync and show "وصلت ✓✓" because the guardians have opened them. A card reads: "٣ عائلات عليها باقي هالشهر. ذكّرهن؟" He taps once. His share sheet opens with a polite MSA message and a statement link that ends with his own Sham Cash number. He never has to ask anyone for money himself.

**Sunday, 18:55.** A lesson ends. He holds the mic: "أخدنا قانون نيوتن التاني، سامي فهم نص، الواجب تمارين ٤ و٥، وأبوه دفع ألف ومية."
- The audio is transcribed on Hessa's own server. The name is replaced before the language model sees the sentence. No audio is stored.
- The confirm card shows topic, homework, "partly understood" (because he said it), and a payment of 1,100 SYP.
- He taps "ثبّت". It takes twelve seconds. On days when the signal is weak, he does the same thing with two taps and one typed line.

**Monday.** Sami's mother opens the note from the link and listens to Rami's 15-second voice note. Her younger son needs grade 9 maths. In "ولادي" she taps "مادة تانية لابني التاني". Hessa suggests Rami's maths colleague. The colleague sees nothing about the family until the mother books. When she does, Rami gets 7 free days.

**Wednesday.** Fourteen weeks to the exam. "My day" shows the ministry countdown and a revision-batch template with 8 places and a waitlist. Rami opens it to families on his list. *(Only if the founder approves D2: he also generates ten multiple-choice questions on circular motion, rejects two, fixes one number, and shares the set through the guardians' view.)*

**Thursday.** Rami has a fever. In his substitute circle, a colleague accepts Thursday's lesson. The guardians confirm. The lesson posts to the colleague's own ledger with each family. Rami's ledger is untouched.

**Friday.** His Term 2 pass ends in 5 days. The app says only "باقتك بتخلص بعد ٥ أيام. تواصل مع سفير حصّة." The payment details reach him by SMS. He sends 2,500 SYP from his salary wallet with reference 481207, and it activates the same day after manual reconciliation. His colleague Lina prefers cash. She pays the ambassador in person and gets a digital code on WhatsApp.

**End of month.** Each family receives the template report: attendance 11/12, topics covered, homework 80%, balance shown separately. Sami's mother forwards an image to his father. It shows "سامي", the teacher's name and Rami's Hessa link, and nothing else.

**What Rami never did:** typed a long message, chased a debt, paid a commission, or saw a student's phone number. What Hessa never did: send a child's name, voice or work to an outside AI provider, or touch the money.

---

## 5. Business model and monetisation ladder

**Price anchors:**
- About 1 USD ≈ 110-118 new SYP, from 11,000-11,800 old SYP in January 2026 [66]. Re-check before printing any price.
- At about 115 SYP/$, **$5 ≈ 575 new SYP: less than one lesson a month** at Damascus prices of about 750 (rural) to 3,000 (upscale) new SYP [62].
- PRD's example lesson price of 600 sits below that floor. Either [62] was converted from old SYP or the PRD example is low. Reconcile before launch (D11).

### 5.1 Teacher tiers

| Tier | Price (new SYP) | Contents | Rationale |
|---|---|---|---|
| **أساسي (free)** | 0 | Profile, calendar, **all three habits** for up to **3 active students** (PRD as today), **export** | All three habits must work for free, so families of a free teacher still get the notebook (§16.12). Export is free for everyone [96]. |
| **محترف** | 600/month · **Term pass 2,500** (Term 1 Sep-Jan or Term 2 Feb-Jun) · **Summer intensive 1,000** (Jul-Aug) · **Annual 5,000** | Unlimited students, monthly family report, groups and packages, statement by SMS, AI voice quota once it ships | Prepaid in round amounts that match physical notes [57]. The terms follow the Syrian school year. List prices are pegged to a USD reference and re-priced each term. |
| **محترف+** (September 2027, *only if* D2 is approved) | about 1,000/month or 4,000 a term | Teacher-owned practice sets, the past-paper shelf, a higher AI quota | Priced to cover higher AI cost. It is not "the differentiator". The habits stay in محترف. |

- **Free cap:** keep **3** (PRD) until experiment E4 shows that 5 increases the number of *paying* teachers at 90 days. Activation is modelled on Calendly's idea that activation happens when the counterparty acts (INFERENCE) [50]: "N active students + 1 guardian opened a note in week 1", with N set by E4.
- **"ظهور مميز" (H-P3):** deprioritised. At about 120 teachers, demand is the constraint, not ranking.
- **Downgrade rule (PRD §16.12, restated):** nothing is deleted and no plan stops. All three habits keep working for existing students. The teacher cannot add students above the cap. Pro+ items already created stay viewable and assigned; only creating new ones is locked.
- **No commission, ever.**

### 5.2 Collecting the subscription in a cash economy (strategy §3's open question)

**Phase 1 (launch to about 300 paying teachers): manual, two rails.**
1. **Sham Cash or Syriatel Cash transfer with a 6-digit reference.** The team reconciles by hand in a spreadsheet and activates the same day. This is the most reachable rail for teachers paid through it [54]. It is **not enough on its own**: there have been reported liquidity freezes [55], an outage [56], and regulatory opacity after Syria's FATF exit [104][105]. Sham Cash may also not reach full-time private tutors, so §9.2 screens for it.
2. **Digital codes sold by ambassador teachers on WhatsApp.** The ambassador collects cash, sends a code, and settles with Hessa weekly through Sham Cash. Commission is 10-20% (to be tested), paid only on codes redeemed by teachers still active after 30 days. Ambassadors are contracted resellers. That is distinct from teacher-to-teacher referrals, which earn days only.

**Phase 2 (after more than 300 paying teachers and a legal opinion):**
- Physical scratch cards through bookshops near schools. At 2,500 SYP, a 10-20% cut is about $2-4 per sale, which may be too little to interest a shop. Test it.
- An automated matching job for references.

**Gated, not scheduled:**
- **Diaspora card gifting.** This needs a foreign Barada Labs entity, a bank account, and written approval from a processor. Card access improved after the 2026 opening to global payment companies [107] (unverified), but processors onboard merchant *entities*.
- **Not used:** in-app purchase (Syrian paid billing unverified, and a 15-30% fee on $5), MTN Cash (reported exit, Zain licence [60]), carrier billing, and **hawala** (removed: AML exposure right after the FATF exit [104]).

**App-store safety:**
- The Play build shows only "باقتك بتخلص بعد ٥ أيام. تواصل مع سفير حصّة." It shows no price, no payment instructions and no link to outside payment, consistent with §19.8.
- Payment details travel by SMS, the web and ambassadors.
- Keep a signed APK on the Hessa website as a fallback channel, since Syrian users are used to installing APKs directly.
- Get a check against Google Play's payments policy before launch.

**Product mechanics:**
- Rewards are paid in free days, never cash.
- No auto-renewal; Superprof's surprise renewals are the warning [6][7].
- Two or three collection events a year instead of twelve.

### 5.3 Parent-side options
- **Free forever:** notes, ledger, reports, search and repeat matching (P8; Remind vs ClassDojo [22][25]).
- **Speculative, at least 12 months out:** a "عيلة+" multi-child dashboard and printed yearly record. Treat it as a test, not a plan.
- **Parent-to-tutor payments by diaspora relatives:** only through a licensed partner that holds the funds [53].

### 5.4 Content take rate (only if D2 is approved)
- **Teacher to their own families:** 0% to Hessa. A ledger line ("ملزمة امتحان: ١٥٠") is collected with the next lesson payment, so no in-app payment is needed.
- **Teacher-to-teacher exchange:** Later. Paid in subscription days, with about 80% to the seller and one fixed split that never rises.
  - TpT pays Basic sellers 55% and Premium sellers 80% [33], and sellers resent tiered splits.
  - Teachable's 2025 pricing change drew complaints [32] (unverified).
  - Tell sellers plainly that most items sell little. A vendor blog reports a median of $525 a month on Podia [31], and many TpT sellers earn little [33].
  - This adds a job for teachers rather than removing one, so it is not tagged E.
- **Never:** white-label per-teacher apps [26] or hosted video.

### 5.5 Revenue reality check (INFERENCE; every input needs validation)

**Assumptions:**
- Blended gross revenue ≈ **$30 per paying teacher a year**. Many buy one or two term passes, fewer buy the annual (≈ $43). A blended figure must sit below the annual price.
- Minus collection cost of about 8% (half of sales through resellers at about 15%, plus rail fees): ≈ $2.4.
- Minus statement SMS for paying teachers: ≈ $2.4.
- Minus the AI quota: ≈ $3.
- **Net ≈ $22 per paying teacher a year.**
- Fixed costs: VPS and services about $1.5k a year, plus self-hosted speech recognition if chosen (GPU hosting, roughly $2-5k a year, unverified).

| Teachers | 10% pay | 20% pay | 35% pay |
|---|---|---|---|
| 300 | 30 → ≈ $0.7k | 60 → ≈ $1.3k | 105 → ≈ $2.3k |
| 1,000 | 100 → ≈ $2.2k | 200 → ≈ $4.4k | 350 → ≈ $7.7k |
| 3,000 | 300 → ≈ $6.6k | 600 → ≈ $13k | 1,050 → ≈ $23k |

*Annual net contribution before team cost.*

- **Break-even:** if the studio's cash cost is about $25-30k a year (a placeholder the founder must replace, D10), Hessa needs about **1,300-1,500 paying teachers**. At realistic conversion rates of 10-35%, that is **4,000-15,000 teachers**.
- The 120-teacher launch yields about $1k a year.
- **Conclusion:** subscriptions prove value and fund operations at the margin. They do not sustain the studio in years 1-2. A second payer (institutes, or exam content through teachers) is a **requirement for years 2-3**, not optional upside, or the studio funds Hessa from other work. That argues for capital discipline [98].

### 5.6 Treasury (new)
- **Problem:** revenue arrives as SYP in Sham Cash or as cash from ambassadors. Costs are mostly in USD to foreign vendors (VPS, AI, SMS, developer accounts). A Sham Cash freeze would also block Hessa's *own* withdrawals [55].
- **Policy:**
  1. Name the legal entity that receives revenue, and where its accounts are held.
  2. Sweep Sham Cash balances weekly.
  3. Name a legal conversion path: a licensed exchange office, or a bank once the post-1124 rules allow it. If a foreign entity exists, diaspora gifting becomes a USD source.
  4. Peg list prices to a USD reference and re-price each term.
  5. Keep 3 months of USD costs in reserve outside Syria if possible.

---

## 6. Growth engine

### 6.1 The loops
1. **Teacher → family (primary).** "ضيف طالب" leads to the guardian link, then notes and statements, so the guardian sees the Hessa brand every week. At about 8 families per teacher, 120 teachers reach about 1,000 parents without ads (INFERENCE) [22].
2. **Family → repeat match.** "ولادي" leads to another child or subject, and from there to a teacher in the first teacher's circle or in search. Measure the second-match rate from day 1.
3. **Teacher → teacher.** Substitutes and overflow, where the guardian receives a suggestion, never a data hand-off. Both teachers get 30 days once the new teacher has **5 recorded lessons** [81].
4. **Artefact loop.** Guardian-generated monthly reports (first name only) and the teacher's "سجلّي" profile are shared on WhatsApp and Facebook (the counterparty-loop analogy [50]).

### 6.2 First 120, then 1,000 teachers
- **Narrow:** 2-3 neighbourhoods × maths, physics and English × grade 9 and baccalaureate (PRD §14). Supply first [82].
- **Ambassadors:** 10-15 respected tutors, given a free first year, a reseller commission and a "سفير حصّة" badge.
- **20-minute onboarding:**
  1. Paste in existing students.
  2. Set the weekly schedule.
  3. Send the first note and the first reminder through the share sheet.
  
  Agents never hold the phone and never see guardian numbers [79][80].
- **Timing, honestly:**
  - Today is 10 December 2026. For the 2027 exams, onboarding must finish by late February 2027.
  - **If the B-slice backend is not live by mid-January 2027, target the 2027-28 school year** (Term 1 from September) rather than rushing.
  - Rushing a ledger app risks data loss, which is the one failure the product cannot survive.
- **120 → 1,000:** expand subject by subject and neighbourhood by neighbourhood, **only once the gates hold after the exam season**. Partner with existing teacher-group admins instead of buying ads. Publish the exam countdown as a free tool.

### 6.3 WhatsApp: a pipe, not a dependency
- **Today:** Android share sheet plus web links (§19.6), with no cost and no platform risk.
- **Test later:** WhatsApp Business utility templates [85]. Availability for Syria-based businesses and current pricing are unverified.
- **PRD inconsistency to resolve:** line 167 lists a "WhatsApp reminder" in Pro, while §19.6 removes the dependency on the WhatsApp API (D11).
- **Never:** group chats, messages to minors, or Telegram for minors.

---

## 7. Phased roadmap

**Filter key:** **E**/1 = reduces teacher effort · **T**/2 = builds parent trust · **R**/3 = creates repeat matching · **B** = the business exception, outside the filter. **Every row names the screen it removes or merges. A row that cannot fill that column is rejected or labelled B.**

### NOW (December 2026 to March 2027): the three habits, without AI

**Build order:** N0 → N4 → N5 → N2 → N1 → N6 → N7 → N8.

| # | Item | Filter | Screen removed or merged | Evidence |
|---|---|---|---|---|
| N0 | B-slice backend live (designed in system-design), with server-side append-only ledger | prerequisite | n/a | ai-plan notes there is no real backend yet |
| N4 | Two-field note (topic and homework), visible to the guardian immediately; push or share-sheet link; read receipts for guardians only | T | The note is a sheet inside "My day", with no separate notes screen | [17][18][19] |
| N5 | "ذكّرهن" plus a no-login statement link plus a "how to pay" line with the teacher's own wallet | E, T | Replaces the teacher typing WhatsApp messages; the statement is a web page, not an app screen | [51] |
| N2 | Offline outbox for "My day" and the ledger (idempotency keys, corrections only by reversing entry); tap entry; small APK | E | No new screen | [68][69][71][84] |
| N1 | Paste-a-list import, parsed on the device by rules, **no AI model**; no first contact with imported numbers | E, R | Replaces repeated "ضيف طالب" forms | P1, P4 [13] |
| N6 | Manual term-pass billing: Sham Cash reference plus digital codes from ambassadors; a spreadsheet; one code field in the existing subscription screen | B | Merged into the existing "اشتراكي" screen | [54][57] |
| N7 | One-tap export (PDF, CSV) for every tier, plus a **policy** of 90 days' notice before any shutdown | T | A button in settings | [96] |
| N8 | Ambassador programme and onboarding script (operations, not code) | E | None (no screen) | [79][108] |

**Moved out of NOW:** voice (N3, to NEXT behind the privacy and habit gates), contact-picker import, physical codes, read receipts on minors' accounts, and digest logic beyond a simple push cap.

**Three gate metrics at 6 weeks:**
- ≥60% of teachers open "My day" on 3 or more days a week.
- ≥30% of lessons have a note delivered within 2 hours. The target rises to 50% once push delivery is verified.
- ≥40% of reminders are followed by "paid" within 7 days.

**Diagnostics** (tracked, not gating):
- Share of lessons with attendance recorded.
- Weekly guardian open rate among app or link users.
- Median active students per teacher, and the share self-added.
- How many guardians install the app.
- Number of prepaid teachers.
- Second-match rate.

### NEXT (March to September 2027): exam season and the trust layer

Four core items, plus voice behind its gates:

| # | Item | Filter | Screen removed or merged | Gate |
|---|---|---|---|---|
| X1 | Monthly family report (deterministic template; guardian-generated share image, first name only) | T, R | Replaces the separate statement view | Layer 1 gate |
| X2 | Exam-season mode: ministry countdown, revision-batch template with capacity and waitlist, notifications queued around shutdowns | E, R | Revision batches reuse the group-lesson flow; no new screen | [74][68] |
| X5 | Repeat-match entry points in "ولادي" (another child, another subject, next year) | R | Inside the existing "ولادي" screen | strategy §2 |
| X7 | Wallet deep link or QR in reminders, pointing to the *teacher's* account | E, T | Replaces the text "how to pay" line | Passes if E3 shows a lift of ≥10 points |
| N3 | Voice "My day" and voice note drafting | E | The separate attendance, payment and note steps leave the daily path | Speech recognition on the device or self-hosted; dialect benchmark; NOW note gate met without AI for 6 weeks |

**Pilots in NEXT (not product builds):**
- **E7:** practice sets with 15 teachers in March-April 2027, *only if D2 is approved*.
- **E8:** substitute circle in one subject.

**Plan for September 2027:** Term 1 passes on sale. محترف+ launches for the 2028 exams if D2 is approved and E7 passes.

**Success metrics:**
- Month-3 teacher retention ≥70%; month-6 ≥55% across the season.
- Term-pass renewal ≥50%.
- ≥15% of families make a second match.
- Reminder-to-paid holds at 500+ teachers.

### LATER (9-24 months): breadth, only where the habits hold

| # | Item | Filter | Screen removed or merged | Gate |
|---|---|---|---|---|
| L1 | Substitute circle and overflow (guardian receives a suggestion) | R, E | Replaces cancelling a lesson by phone | E8: >50% of lessons covered |
| L2 | Teacher-owned practice sets and past-paper shelf (محترف+) | B | none | D2 approved; E7 <5% factual errors; MCQ format verified per subject |
| L3 | "سجلّي" verified profile; returnee and catch-up tags | T, R | Replaces the static public profile | Layer 1 gate held for a full term |
| L4 | Adults-only teacher circles co-run with group admins | E, R | none | Community evidence gathered first |
| L5 | Licensed e-money partner's collection API | E, T | Replaces the deep link | A Decision 1124 licensee available [53] |
| L6 | Institutes: per-seat pricing on `Organization` | B | n/a | ≥1,000 retained teachers; legal check [28][49] |
| L7 | Diaspora gift passes | B | Web only | Foreign entity plus processor approval in writing |
| L8 | Physical scratch cards through bookshops | B | none | >300 paying teachers plus a legal opinion |
| L9 | Student practice layer (Layer 4) | T | none | D4 approved; linked guardian required |

**Success metrics:**
- ≥1,000 paying teachers.
- Net revenue retention by season ≥100%.
- ≥25% of new families come through repeat matches.
- **AI cost** within per-plan quotas set from measured cost per action. Practice-set generation is limited to محترف+. (≤10% of revenue would be about $3 per teacher a year, which is why CoPilot-style in-lesson AI at ~$20 a year [16] is not planned.)
- Zero minor-safety incidents.

**What not to build:** see the dedicated section at the end.

---

## 8. Risks, anti-patterns, guardrails and regulation

### 8.1 Strategic risks
| Risk | Evidence | Mitigation |
|---|---|---|
| Free tool with no payer | Teachmint before its pivot [28], Kippa [78], Edmodo [96] | Cap on free students; prepaid terms from day 1; measure weekly use, not downloads [77] |
| **Studio can't be sustained on subscriptions** | §5.5 | Lean costs; a second payer evaluated for year 2 (D10) |
| Launching too early on an immature backend | ai-plan: no real backend yet | Mid-January go/no-go for the 2027 season |
| Demand pulled forward, then reversed | Unacademy and Vedantu [98][99] | Expand only when the gates hold *after* the exam season |
| Exam seasonality | INFERENCE | Term 1 and summer passes; "next year" re-match prompts in summer; returnee catch-up demand |
| A single collection rail fails, or Hessa's own revenue is frozen | [55][56] | Two rails; weekly sweep; USD reserve (§5.6) |
| Currency erosion | [66] | USD-pegged list price re-priced each term; no lifetime locks |
| App removed from the store for steering payments | Play payments policy | No payment instructions in the app; APK fallback |
| AI provider cut off | [42][43] | Every AI action has a manual path; the habits never depend on AI |
| Message cost exceeds revenue | §3 Layer 1 | No SMS per note; push and share sheet |
| Over-messaging parents | [18][20] | Push cap; notes are never delayed |
| Ambassador misconduct | [80] | Code of conduct; commission tied to 30-day retention; random call-backs |

### 8.2 Minor-safety guardrails (non-negotiable; §16.8, §20, ai-plan)
- A linked guardian sees every channel, note, attachment, practice result and payment prompt, enforced by tests. Visibility is never an experiment arm.
- A minor's phone number is never shown to a teacher. Payment prompts go only to guardians. Payment references contain plan IDs, never names.
- **No minor data to any AI provider:**
  - Speech recognition runs on the device or is self-hosted before any voice feature ships.
  - `maskNames` runs before any call to a language model.
  - No audio is stored.
  - No AI path takes a list of student names as input (so import is rules-only).
  - No stored notes, attendance or scores go to a model (so the report is a template).
  - No student free text and no student work go to a model (so there is no homework-photo marking).
  - No AI output is aimed at students.
- No public leaderboards, no student-to-student chat, no minors in teacher circles. Substitutes for a minor's lesson need guardian consent. Shared reports show first names only and are generated by the guardian.
- Hessa owns compliance. Do not shift child-safety liability onto teachers through terms of service; that was the core of the 2023 FTC order against Edmodo [97].
- **Recommended rule (D3):** every *new* surface beyond the three habits (Layers 4-6, reminders included) requires a linked guardian for any minor, even when the §20 setting is "اختياري".

### 8.3 AI-privacy guardrails
- Every write goes through a draft and a confirm card, labelled "اقترحه المساعد، وثبّتّه أنت".
- One provider in v1, called only from the backend, with contractual no-training terms where available. Re-check terms for Syria.
- Per-plan monthly quotas. Cost logged per action.
- Never generate behaviour plans or "student profile" judgements [39][40].

### 8.4 Regulatory considerations
- **CBS Decision 1124 (reported August 2026; unverified):** a licence is needed for payment and e-money activity [53]. Hessa selling its own subscription is lower risk; routing parent-to-teacher funds is not allowed without a licensed partner. **A Syrian legal opinion is needed before resellers or physical codes.** Prepaid codes sold through third parties may count as e-money.
- **Currency:** the redenomination [66]. The deadline for exchanging old notes is reported as the end of July 2026 [109], but another stream reports a later date; verify. Show new SYP only.
- **App stores:** the App Store reportedly returned in September 2025 [106] and Google Play in January 2026 [61]. Sell passes only outside the app (§19.8) and check the steering rules.
- **Ministry:** complement the national digital platform [65] rather than compete with it. Copyright on official past papers is unverified.
- **Data:** the dossier found no Syrian data-protection law (a gap). Keep the stricter stance above and document where data is stored and each provider's terms.

---

## 9. Open questions and validation plan

### 9.1 Decisions for the founder
Consolidated, with recommendations, in **"Decisions needed from the founder"** at the end.

### 9.2 Interviews (before the next round; strategy §6.4 requires at least 5 + 5)
**Expand to 12 teachers and 12 parents across 2 neighbourhoods, plus 3 prospective ambassadors and 3 teacher-group admins.** Add 5 bookshop owners only when L8 approaches.

- **Teachers:**
  - How do you record attendance and debts today?
  - How many students would you paste in on day 1?
  - When were you last embarrassed asking for money? Walk me through it.
  - **Screening count: do you hold Sham Cash, and can you withdraw from it?** This sets the E6 threshold.
  - Would you prepay a term? Through whom?
  - Do you dictate with your keyboard today?
  - Who covers you when you're sick?
- **Parents:**
  - Would you install an app, or only open links?
  - Text, voice notes or calls?
  - Would you forward a monthly report? To whom?
  - Is a reminder from the app easier or harder than one from the teacher?
  - How many children and subjects next year?
- **Ambassadors:** Would you resell digital codes at 10-20%? How would you settle each week?
- **Group admins:** Would you co-run an exam-tips digest?

### 9.3 Experiments (each with a decision rule)
| # | Experiment | Metric | Decision rule |
|---|---|---|---|
| E1 | **Notification** defaults: immediate push vs weekly digest (visibility is not a variable) | Weekly guardian open rate; opt-outs | Keep the arm with higher opens and no rise in opt-outs |
| E2 | Text-only note vs note plus 15-second teacher voice note | Open and reply rate | Voice wins by ≥10 points → make voice the default prompt |
| E3 | Reminder alone vs reminder plus "how to pay" line | Paid within 7 days | ≥10-point lift → build X7 |
| E4 | Free cap 3 vs 5 | Paying teachers at 90 days | Choose the cap that maximises *paying* teachers |
| E5 | Month vs term vs annual offered at renewal | Uptake; collection cost | If ≥50% choose term or annual → term is the default |
| E6 | Sham Cash vs ambassador code | Completion, time to activate, ops minutes | Keep any rail with >15% share |
| E7 | Practice sets with 15 teachers (if D2 approved) | Teacher approval rate per item; numeric errors | <5% factual errors after review → L2; otherwise curriculum grounding first |
| E8 | Substitute circle in one subject | Lessons covered rather than cancelled | >50% covered → L1 |
| E9 | Guardian-shared report image | Forwards; inbound families mentioning it | Any measurable inbound → invest in the artefact loop |
| E10 | Guardian app installation | Share of guardians who install vs only open links | Sets the delivery ladder and the gate denominators |

### 9.4 Research gaps to close
- Current hours of power in Damascus, and whether exam-day shutdowns continue in 2026-27.
- FCM reachability from Syria; A2P SMS prices on Syrian carriers.
- **Exam format by subject** (is it really multiple choice?) before D2.
- Sham Cash merchant terms, and whether private tutors hold it.
- A legal opinion on reseller codes under Decision 1124, and on the Play payments policy.
- Options for a foreign entity and a processor.
- Arabic, Damascene-dialect speech-recognition accuracy on the device or self-hosted, and its GPU cost.
- Teacher-community and child-safety evidence (stream ran out of budget).
- An LLM accuracy benchmark for Syrian-curriculum maths and physics MCQs.

---

## What we deliberately won't build (and why)

**Never:**

| Won't build | Why |
|---|---|
| Commission on lessons, or anti-bypass policing | Bypass destroys fee revenue and goodwill [5][11][12]; Hessa owns neither money nor classroom (P3) |
| A Hessa wallet, float, lending, BNPL or late fees; routing parent-to-teacher money | Needs a licence under Decision 1124 [53]; Byju's and Kippa [78][89] |
| Hawala for subscriptions | AML exposure after the FATF exit [104]; operational load |
| Auto-renewing subscriptions; prices shown only in USD | Surprise renewals [6][7]; cash rails are prepaid [57] |
| Payment instructions or prices inside the Play build | Removal risk under store steering rules |
| Group chats; any teacher-to-minor channel the guardian cannot see; read receipts on minors' accounts | [102]; §16.8; exposes the minor's activity patterns |
| A student-facing AI tutor or answer bot; AI behaviour or "student profile" judgements | [39][40][91]; no-minor-data rule |
| **Photo-of-homework AI marking** | The content is the minor's own work; cropping does not change that |
| Any AI path whose input is a list of student names (for example, voice bulk import) | `maskNames` cannot mask names not yet in a list |
| Cloud speech-to-text for features about minors | Audio containing the name reaches the provider before masking |
| AI-written monthly reports | Stored performance data about a minor would reach the provider |
| Lesson recording or transcription | Minors; no-minor-data rule |
| SMS for every note | Cost exceeds revenue per teacher |
| A licensed question bank or curriculum library | Curriculum in flux [67]; ministry platform [65]; Chegg [90] |
| White-label per-teacher apps, hosted video, a pandemic-style "go online" pivot | [26][28][98] |
| Features that help teachers tutor their own school pupils | Conflict of interest [63] |
| Leaderboards among minors; cash-reward referrals between teachers | Fake sign-ups; safety (ambassadors are contracted resellers, a separate case) |
| A lifetime price lock in SYP | Currency erosion; replaced with "30% below list" |

**Not now (gated):**
- A multi-provider `AiRouter` (PRD §22.4: one provider in v1).
- "ظهور مميز" (demand-limited).
- Physical scratch cards (until >300 paying teachers and a legal opinion).
- Diaspora gifting (until a foreign entity and a processor exist).
- The student layer (D4).
- In-lesson CoPilot (the evidence is from online US tutoring [16]; the cost doesn't fit).
- Badges and the price guide (no evidence of effect).
- WhatsApp Business API (unverified for Syria; §19.6).

---

## Decisions needed from the founder

| # | Decision | Recommendation | Why it matters |
|---|---|---|---|
| D1 | Free cap: 3 or 5 active students? | **Keep 3** (PRD) until E4 shows 5 increases *paying* teachers | The only argument for 5 was a misread Calendly analogy |
| D2 | Teacher-owned practice sets and past-paper shelf: they **change PRD §2** ("AI question bank"). Approve or defer? | Defer the build; approve only the E7 pilot (March-April 2027) after verifying the exam format by subject | Pulls the thesis toward exam content; also the main candidate for second revenue |
| D3 | Require a linked guardian for minors on every new surface (Layers 4-6, reminders), overriding "اختياري" in §20? | **Yes** | Unlinked minors can't be reminded and widen the safety surface |
| D4 | Student practice layer: in or out of v1? | **Out of v1**; revisit after a full season | Strategy §3 keeps the student side light |
| D5 | Speech-recognition path: on the device or self-hosted (GPU cost)? Is keyboard dictation by the user acceptable in the meantime? | On the device if the dialect benchmark passes; otherwise self-hosted. Accept keyboard dictation as the user's own OS choice | Cloud speech-to-text breaks the no-minor-data rule |
| D6 | Launch season: 2027 exams or 2027-28 school year? | **Go/no-go on 15 January 2027**: B-slice backend live, or target September 2027 | 11 weeks; a ledger cannot ship half-built |
| D7 | Prices: Term 2,500 / Summer 1,000 / Annual 5,000 / Month 600; re-priced each term against a USD reference; founding teachers 30% below list, ambassadors' first year free | Approve as a starting point; validate with E5 | Prices set in SYP in December erode |
| D8 | Ambassador reseller commission (10-20%) and code of conduct | 15% to start, paid on 30-day retention | Main collection rail for teachers without Sham Cash |
| D9 | Treasury: legal entity, accounts, conversion path, weekly sweep; a foreign entity for diaspora? | Settle before taking the first payment; decide on a foreign entity by Q3 2027 | Hessa's own revenue can be frozen |
| D10 | Studio cost baseline and the second-payer path (institutes vs exam content) | Fill in the real cost; pick one path to explore in year 2 | Subscriptions break even only at about 1,300-1,500 paying teachers |
| D11 | Resolve PRD inconsistencies: the "WhatsApp reminder" in Pro (line 167) vs §19.6; the example lesson price of 600 vs market data | Follow §19.6; update the example to market prices | Prevents building against a contradiction |
| D12 | AI quota per plan (open in ai-plan) | Set from measured cost per action after the voice pilot | Keeps AI within about $3 per teacher a year |
| D13 | "ظهور مميز": deprioritise? | **Yes**, until searches clearly outnumber teachers per subject and neighbourhood | Demand, not ranking, is the constraint at 120 teachers |
| D14 | Budget for a legal opinion (Decision 1124 resale, Play policy, past-paper copyright) | Commission one opinion covering all three before N6 scales | Three recommendations depend on it |

---

## Consolidated sources

*Numbering is kept stable with the research dossier for traceability. A few entries are retained for reference where the final text no longer relies on them (for example [59], previously cited for Cafe Bazaar). Items marked unverified in the text could not be confirmed live in this round.*

1. https://help.preply.com/en/articles/4171383-preply-commission-model
2. https://www.aap.com.au/aapreleases/cision20260121ae65576
3. https://preply.com/en/blog/preply-announces-new-ai-powered-features-to-guide-the-future-of-personalized-learning-in-a-human-ai-world
4. https://support.wyzant.com/tutors/tutor-payments/what-is-the-fee-structure-for-tutors-listed-on-wyzant/
5. https://terminus.prod.bbb.org/us/il/chicago/profile/tutoring/wyzantcom-0654-88349022/complaints?page=2
6. https://www.superprof.co.uk/blog/charges-payments-superprof/
7. https://ca.trustpilot.com/review/superprof.co.uk
8. https://help.mytutor.co.uk/en/articles/8286635-disintermediation-policy-for-tutors
9. https://support.italki.com/hc/en-us/articles/206352068
10. https://s206.q4cdn.com/118732467/files/doc_financials/2025/q4/Nerdy-4Q2025-Shareholder-Letter.pdf
11. https://www.kellogg.northwestern.edu/faculty/bray/doc/disintermediation/disintermediation.pdf
12. https://pubsonline.informs.org/doi/10.1287/mnsc.2020.3583
13. https://www.softwareadvice.com/tutoring/tutorbird-profile/
14. https://www.capterra.com/p/171305/Fons/
15. https://help.tutorcruncher.com/en/articles/12960884-progress-reports
16. https://arxiv.org/pdf/2410.03017v2
17. https://www.povertyactionlab.org/node/2353 ; https://jhr.uwpress.org/content/early/2019/07/02/jhr.56.1.1118-9837R1
18. https://www.hks.harvard.edu/publications/underutilized-potential-teacher-parent-communication-evidence-field-experiment
19. https://www.hks.harvard.edu/publications/simplification-and-defaults-affect-adoption-and-impact-technology-decision-makers-do-0
20. https://www.nber.org/papers/w24827
21. https://www.povertyactionlab.org/evaluation/limiting-learning-loss-using-phone-based-programming-during-covid-19-botswana?lang=en
22. https://techcrunch.com/2021/01/26/classdojos-second-act-comes-with-first-profits/
23. https://www.classdojo.com/plus/
24. https://stripe.com/au/customers/brightwheel
25. https://www.eschoolnews.com/newsline/2023/12/08/parentsquare-acquires-remind-expanding-options-for-school-home-engagement/
26. https://inc42.com/features/from-enabler-to-aggregator-classplus-flips-its-edtech-playbook/
27. https://yourstory.com/2022/09/classplus-buys-matrix-partners-pivot-ventures-stake-testbook/amp
28. https://entrackr.com/2023/04/teachmint-pivots-to-focus-solely-on-digitizing-schools/
29. https://entrackr.com/fintrackr/teachmint-revenue-jumps-28x-to-rs-205-cr-in-fy26-12612591
30. https://www.kajabi.com/blog/why-most-online-courses-never-sell
31. https://podia.com/articles/how-to-create-a-course
32. https://teachable.com/blog/2025-pricing-and-plan-updates
33. https://en.wikipedia.org/wiki/Teachers_Pay_Teachers ; https://designbeep.com/2026/11/03/tpt/
34. https://news.gallup.com/poll/691967/three-teachers-weekly-saving-six-weeks-year.aspx
35. https://educationendowmentfoundation.org.uk/news/teachers-using-chatgpt-alongside-a-guide-to-support-them-to-use-it-effectively-can-cut-lesson-planning-time-by-over-30-per-cent
36. https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/aila-teacher-choices-trial
37. https://arxiv.org/html/2507.00456v3
38. https://arxiv.org/pdf/2502.12397v3
39. https://www.commonsensemedia.org/press-releases/ai-teacher-assistants-need-better-safety-measures-common-sense-media-report-finds
40. https://www.the74million.org/article/was-los-angeles-schools-6-million-ai-venture-a-disaster-waiting-to-happen/
41. https://www.techcrunch.com/2025/03/26/ais-coming-to-the-classroom-brisk-raises-15m-after-a-quick-start-in-school
42. https://blog.khanacademy.org/teachers-in-44-countries-now-get-free-access-to-khanmigo-in-english-thanks-to-microsoft-support
43. https://www.enabbaladi.net/824230/
44. https://www.businesswire.com/news/home/20260212058106/en/Toast-Announces-Fourth-Quarter-and-Full-Year-2025-Financial-Results
45. https://meritechcapital.com/blog/servicetitan-s-1-breakdown
46. https://www.fresha.com/help-center/knowledge-base/billing-and-fees/101357-about-the-marketplace-new-client-fee
47. https://medium.com/@asbaines/the-true-cost-of-fresha-276d6856bcc0
48. https://techcrunch.com/2021/10/13/mindbody-acquires-classpass-in-all-stock-deal-and-secures-500-million-investment
49. https://squareup.com/us/en/press/unified-pricing-and-packaging
50. https://go.pendo.io/rs/185-LQW-370/images/4.%20Track%202_Calendly%20%2B%20Pendo_Going%20viral.pdf?version=0
51. https://medium.com/okcredit/record-remind-and-payments-a-full-stack-model-that-ticks-all-the-right-boxes-for-merchants-7a465b01f418
52. https://kalungi.com/blog/saas-churn-rate-benchmarks
53. https://english.enabbaladi.net/archives/2026/08/syria-central-bank-approves-electronic-payment-system/
54. https://english.enabbaladi.net/archives/2025/05/sham-cash-app-technical-concerns-and-incomplete-benefits/
55. https://www.almodon.com/economy/2026/08/20/شام-كاش-رواتب-السوريين-موجودة-لكن-لا-سحوبات-أين-السيولة
56. https://sana.sy/locals/2421158/
57. https://www.canva.com/help/canva-pro-with-fawry/
58. https://news.mit.edu/2016/mobile-money-kenyans-out-poverty-1208
59. https://techcrunch.com/2017/01/29/apple-has-allegedly-begun-removing-iranian-ios-apps-from-the-app-store/
60. https://www.semafor.com/article/07/01/2026/kuwaiti-telecom-zain-group-lands-syria-mobile-license
61. https://www.aa.com.tr/en/middle-east/google-services-resume-in-syria-after-years-long-ban-under-assad-regime/3802701
62. https://english.enabbaladi.net/archives/2025/06/private-lessons-surpass-financial-means-of-parents-in-damascus-and-its-suburbs/
63. https://english.enabbaladi.net/archives/2025/03/damascus-schools-high-costs-and-favoritism/
64. https://english.enabbaladi.net/archives/2026/02/low-teacher-pay-puts-pressure-on-education-quality-in-darayya
65. https://sfuturem.org/en/2025/11/launch-of-the-first-digital-educational-platform-in-syria/
66. https://www.aljazeera.com/economy/2026/1/5/syrias-new-currency-removes-al-assad-family-images-seeks-to-boost-economy
67. https://english.ahram.org.eg/News/580967.aspx
68. https://www.accessnow.org/campaign/no-exam-shutdown-2025/
69. https://www.aljazeera.com/features/2026/7/13/its-expensive-syrias-electricity-has-improved-but-challenges-remain
70. https://datareportal.com/reports/digital-2026-syria
71. https://gs.statcounter.com/os-market-share/mobile/syrian-arab-republic
72. https://www.unhcr.org/sites/default/files/docs/default/2026-07/unhcr-returns-to-syria-regional-update-April-May-2026_0.pdf
73. https://english.enabbaladi.net/archives/2025/08/returning-syrian-students-struggle-with-education-gaps/
74. https://sana.sy/en/education/2334053/
75. https://research.nu.edu.kz/en/publications/shadow-education-in-conflict-affected-contexts-experiences-of-int/
76. https://yourstory.com/2021/08/product-roadmap-fintech-startup-khatabook-10-million-msme-users
77. https://kr-asia.com/indian-mom-and-pop-stores-use-okcredit-to-digitize-sales-records-startup-stories
78. https://techcabal.com/2023/10/19/why-kippa-left-agency-banking/ ; https://launchbaseafrica.com/2025/08/18/founders-exit-website-down-the-unraveling-of-target-global-backed-kippa-that-raised-over-14m/
79. https://news.cornell.edu/stories/2026/06/onboarding-support-helps-merchants-adopt-digital-payment-methods
80. https://par.nsf.gov/servlets/purl/10326325
81. https://support.google.com/pay/india/answer/13267498?hl=en
82. https://www.lennysnewsletter.com/p/how-to-kickstart-and-scale-a-marketplace-business---part-3-cracking-the-chicken
83. https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf
84. https://medium.com/googleplaydev/shrinking-apks-growing-installs-5d3fcba23ce2
85. https://developers.facebook.com/docs/whatsapp/pricing
86. https://www.wamda.com/index.php/2026/09/jordans-abwaab-acquires-egyptian-edtech-eduact
87. https://wamda.com/2026/07/noon-academy-acquires-almakhfi-strengthen-saudi-edtech-offering
88. https://www.businesstoday.in/technology/news/story/from-22-billion-peak-to-debt-traps-and-lawsuits-how-byjus-empire-collapsed-533611-2026-05-28
89. https://www.context.news/money-power-people/loss-after-loss-indian-parents-say-byjus-pushed-them-into-debt
90. https://fortune.com/2025/10/28/chegg-layoffs-ceo-dan-rosensweig-poster-child-ai-slashing-staff-shares/
91. https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html
92. https://www.nber.org/papers/w27476
93. https://edworkingpapers.com/sites/default/files/ai24-1031.pdf
94. https://link.springer.com/10.1007/s10648-020-09572-8
95. https://english.enabbaladi.net/archives/2025/06/exams-for-basic-and-secondary-certificates-begin-in-syria/
96. https://edsurge.com/news/2022-08-16-popular-k-12-tool-edmodo-shuts-down
97. https://en.wikipedia.org/wiki/Edmodo
98. https://techcrunch.com/2025/12/10/unacademys-founder-says-startup-is-now-worth-less-than-500m-confirms-ma-talks
99. https://www.outlookbusiness.com/news/what-firings-in-unacademy-vedantu-and-lido-tell-about-the-future-of-edtech-in-india-news-196682
100. https://techcrunch.com/2015/07/31/why-homejoy-failed-and-the-future-of-the-on-demand-economy
101. https://www.wamda.com/index.php/en/2025/04/seesaw-acquires-little-thinking-minds-expand-learning-solutions-globally
102. https://www.khaleejtimes.com/uae/education/school-whatsapp-group-policies-setting-ground-rules
103. https://www.businesswire.com/news/home/20250806424975/en
104. https://smex.org/?p=36337
105. https://www.agbi.com/analysis/banking-finance/2026/08/economists-issue-warning-on-syria-ailing-banks/
106. https://www.newarab.com/news/apple-products-app-store-return-syria-amid-sanctions-lift
107. https://english.enabbaladi.net/archives/2026/05/syrias-central-bank-allows-banks-to-work-with-global-payment-companies/
108. https://www.classdojo.com/become-mentor/
109. https://www.intellinews.com/syrian-central-bank-extends-currency-exchange-deadline-to-end-july-445717/

*Local documents used: /home/user/Hessa/docs/strategy.md, /home/user/Hessa/docs/prd.md (§1-2, §14, §15.2, §16.8, §16.12, §19, §20, §22), /home/user/Hessa/docs/ai-plan.md, /home/user/Hessa/docs/system-design.md.*