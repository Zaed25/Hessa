# Hessa: the complete teacher ecosystem. Vision, modules, models to copy, and the build path

*Draft for the founder. Barada Labs, 10 December 2026. Claims with a number in brackets [n] come from the round-1 and round-2 research dossiers and are listed in the sources at the end. Anything labelled **INFERENCE** is our own reasoning. Anything labelled **unverified** rests on one weak source or on the company's own claims. Every price and projection in this report is a hypothesis to test in the field. None of them is a finding.*

---

## 0. What changed since round 1

Round 1 treated today's Hessa (the private tutor's office, the family notebook, and a marketplace) as fixed. It then asked which features to add inside the strategy compass and the "v1 out of scope" list. Within those limits the advice was sound: build the three weekly habits, keep the ledger, add no content and no centres. But it was small. It never asked what a teacher's whole professional life looks like, or who else would pay for it. This round drops those limits on purpose. It treats the school teacher, the centre owner and the diaspora tutor as first-class customers. It studies the Egyptian and MENA teacher economy that the founder pointed to, starting with Sahahly. It also designs Hessa as a connected set of modules sharing one identity and one data layer, instead of an app with a feature list. The safety rules do not change: guardian visibility, a minor's number is never shown, no minor's personal data goes to an AI provider, and the ledger is append-only. In this round they become design constraints that every module inherits.

The research findings that changed our thinking:

1. **Sahahly is real, and it is not an app.** It is a human-plus-AI "assistant team" service for star teachers [1][2].
2. **Abwaab bought Eduact in September 2026** specifically to "reach Egypt's students through their teachers" [9][10]. A large regional company paid for exactly the layer Hessa is building.
3. **Egypt has already solved cash-based digital teaching** with printed activation codes sold through centres and bookshops [15][16][18].

---

## 1. The vision in one page

**Hessa is the teacher's whole professional life in one app.** It serves the private tutor, the school teacher who also tutors (most Syrian school teachers do), and the centre or institute that employs both. The teacher has one identity, one calendar and one reputation. Inside sit separate workspaces: **my private work** (شغلي الخاص), **my school classes** (صفوفي), **my centre** (معهدي) and **online** (أونلاين). Each workspace keeps its own money and student records. Around that sit the things a teacher does every week: preparing, marking, reporting to parents, getting paid, selling a revision pack, finding a substitute, learning the new curriculum, and earning in dollars from a family in Berlin.

Why this can win (INFERENCE, grounded in the evidence):

- **The teacher is the distribution channel in this region.** Abwaab bought Eduact to reach students through their teachers [9][10]. Noon built its business on a few star teachers [35]. Classplus's direct-to-student pivot put it in conflict with the tutors it served [55].
- **Syrian teachers cannot live on one role.**
  - An experienced teacher earned about $40 a month in March 2025 [87].
  - Even after Decree 102 (+200%) [88], a public employee earns roughly $120–150 a month [129].
  - One upscale Damascus lesson costs about 300,000 old SYP [85].
  - So the school job and the tutoring job are the same person's survival plan, and no product in Syria serves both.
- **Content is a commodity; the relationship is not.**
  - Free curriculum video is everywhere: Madrasa [stream 2], Edraak [41], and YouTube baccalaureate playlists.
  - Chegg's answer business collapsed when AI made answers free [116].
  - What cannot be copied is the record of who attended, what they scored, what they owe, and who taught them.

### Persona 1: Ustaz Samer, baccalaureate maths tutor, Damascus (Mezzeh)

**Before.**
- 45 students in groups of 6–8, plus 10 one-to-one students.
- A paper notebook for attendance and money. WhatsApp voice notes to parents when he remembers.
- Sunday nights photocopying a revision packet at the stationery shop.
- In April he spends four evenings marking a 60-paper mock exam by hand. After that he still has to tell each family how their child did.
- Two families owe him two months and he is too embarrassed to ask.
- Last summer a former student's family in Gaziantep asked for online lessons. He refused because he had no way to get paid.

**After.**
- **Morning.** He opens "My day" and says "the 5 o'clock group all attended, Rami paid 600." He confirms the card. The app sends the reminders, so he never has to ask for money himself.
- **Mock exam.**
  - He generates the mock from the question bank tagged to the Syrian curriculum (units 3–5, versions A and B) and prints it with a Hessa answer sheet.
  - He scans the 60 sheets with his phone camera in twelve minutes, offline.
  - Each guardian gets a one-page result: score, the three weakest units, and the next lesson's focus.
- **The written section.** A Hessa assistant (a vetted maths graduate in Damascus) marks it overnight from cropped answer images that carry no names.
- **Storefront.**
  - His public page sells "Night-before-the-exam: functions" as a PDF plus 6 audio lessons.
  - Families pay with a Hessa code bought at the bookshop below his building, or by Sham Cash.
  - The Gaziantep family pays in Turkish lira through Hessa Online, and the money lands in the ledger as dollars.
- **Income.** About $70 a month of extra income that did not exist before (INFERENCE, illustrative), and he spends less time marking.

### Persona 2: Ms. Rana, public-school Arabic teacher, Homs, who also tutors

**Before.**
- Three ninth-grade classes of 55–66 students (class sizes like this are documented [87]).
- No devices in the room. A paper grade register. Term averages calculated by hand for the administration.
- After school she gives eight private lessons a week.
- The ministry keeps changing the curriculum [stream 6]. She learns the changes from a Telegram PDF.
- Her salary arrives in Sham Cash and she cannot always withdraw it [83].

**After.**
- **In class.**
  - Her "My school" workspace is **free**.
  - She runs a 5-question check with printed Hessa Cards (the Plickers model [49]): students hold up cards and she scans the room with one phone.
  - Results drop into a gradebook laid out in the Syrian term format.
  - She exports the term register as a PDF for the administration.
- **Lesson prep.** The prep studio drafts tomorrow's lesson plan and a worksheet for "النحو: الممنوع من الصرف" from the curriculum spine, and she edits it.
- **Parents.** Class guardians get a polite term broadcast, without anyone's phone number being exposed.
- **The guardrail.** Hessa never offers her private-tutoring page to her own school pupils' families, and school data never feeds her private marketing.
- **Private work.** Her eight private students run in the private workspace on the Pro pass, paid once per term with a code.
- **Career.**
  - She finishes a 10-minute audio course on the new curriculum, sponsored by an NGO, and earns a badge on her teacher passport.
  - A private school in Homs sees the passport and offers her an evening session. The ministry allowed private schools to run evening sessions in 2025 [93].

### Persona 3: Abu Fadi, owner of a baccalaureate institute, Damascus (Midan)

**Before.**
- 12 teachers and about 250 students. Courses cost about 2M SYP, paid in two instalments [92].
- A secretary keeps an Excel sheet and a cash box.
- Each month there is a dispute with two teachers over their percentage.
- Absences are discovered a week late. Parents call to ask "did my son come?"
- Exam-season mock exams are marked by the teachers, late and inconsistently.

**After.**
- **Attendance.**
  - Students tap a printed QR card at reception. The card carries a code only, no name.
  - The guardian gets "arrived 4:02" within seconds.
- **Money.**
  - Instalments sit on the append-only ledger.
  - The "who has not paid the second instalment" list is one voice command.
  - At month end each teacher gets an automatic payout statement under the agreed rule (percentage, per student, or room rent), and the disputes stop.
- **Mock exams.** The institute buys a mock-exam campaign: Hessa prints the papers, its assistant team marks them, and the institute gets a rank table. The institute uses the rank table as marketing.
- **Teachers.** All 12 teachers were already on Hessa, which is why he signed up. When one leaves, she keeps her passport and her own students' history, and he keeps his books.
- **Cost.** About $25 a month (INFERENCE, to validate), which is less than one student's monthly instalment.

---

## 2. Models to copy (17 case studies)

### 2.1 Sahahly (صححلي), Egypt: "a teacher-assistant team as a service"

**What it is.**
- A Cairo company founded in 2020 or 2021 (sources conflict), with 11–50 staff [2][3].
- It provides "comprehensive assistant services to IGCSE teachers in Egypt":
  - exam correction and exam creation
  - student monitoring and office hours
  - performance-tracking reports
  - **marketing campaigns for the teacher** [2]
- Its site calls it a "360° academic operations partner". Trained human assistants plus AI and automation handle marking, report cards, student follow-up, parent communication and dashboards [1].
- Two tiers:
  - *Teacher Tools*: self-serve software.
  - *Managed Service*: "we prepare teacher and parent reports and support follow-up" [1].
- AI does the first marking pass against the mark scheme; humans review it [1].
- A Play Store app, "صححلي – Sahaahly", is a bubble-sheet grader [6].
- Former staff describe running office hours, writing weekly exams, invigilating online, and acting as "the main contact for parents" [7].
- Co-founder Youssef Sallam describes himself as a medical student [stream 1].
- **Do not confuse it with Sakhr's "Sahehly"**, an Arabic spell-checker [8].

**Numbers (self-reported, unverified).**
- Claims vary: "100 assistants", "80% automated", "3,000,000+ papers corrected", and "about 75 teachers and 50,000 students and parents" [1].

**Shark Tank Egypt.**
- A CBC preview described it as a platform that "uses AI to help teachers grade exams and assignments and analyse student levels" [5].
- A fan-run tracker lists Season 5, Episode 3 (rescheduled to air 23 October 2026), with a **deal with Ayman Abbas of EGP 2M for 30%** [4].
- The tracker itself says its deal data is unverified, and no CBC or company confirmation was found.
- If the deal is accurate, the implied post-money valuation is about EGP 6.7M, which is small (INFERENCE).
- Note: three research streams could not find Sahahly at all. Four found it through Wuzzuf, its own site and the Play Store. Its existence is solid; its deal and traction are not.

**Why it works (INFERENCE).**
- In Egypt a successful "مستر" already pays human assistants (مساعدين) to mark, take attendance, call parents and answer students.
- Sahahly professionalised and outsourced an **existing paid job** and is automating it step by step. It started with IGCSE teachers, who can pass the cost on to rich families.
- It sells **time back and a parent report that justifies the teacher's fee**, not software.

**What Hessa copies.**
- The "assistant" as a product line: on-device OMR plus AI-suggested marks plus an optional vetted human assistant team, sold per batch in exam season.
- The parent report "beyond the grade".
- "Marketing for the teacher" as part of the offer (Hessa's storefront and passport).

**What Hessa avoids.**
- A payroll-heavy service as the core. Labour scales linearly with revenue, and the valuation signal (if true) is small.
- One-curriculum concentration.
- Hessa's human layer should be a **marketplace of vetted assistants working inside the software**, not a large staff.

### 2.2 Eduact → Abwaab (Egypt and Jordan, September 2026): the exit that proves the thesis

**What.** SaaS for independent teachers and small centres, founded in 2020 by Adham Hamed and Ali Hisham. It covers content, assessments, grading, payments, and workflows that mix online and offline teaching [9][12]. The problem was framed as "collecting fees over WhatsApp, tracking grades in notebooks, scheduling sessions by phone" [10].

**Outcome.**
- Acquired by Abwaab (active in 6 MENA markets) in September 2026, price undisclosed. It was Abwaab's second acquisition that year [9][11].
- The logic runs both ways: Eduact's teachers get Abwaab content, and Abwaab's students reach physical centres [9].
- No user numbers were disclosed.

**Why.** Whoever owns the teacher's daily workflow owns the route to the student (INFERENCE).

**Copy.** The teacher-plus-centre operating layer, mixing online and offline. Position Hessa's teacher network as the strategic asset.

**Avoid.**
- Becoming only a back office that is easy to bolt onto someone else's content.
- Also note the threat: a funded Abwaab may push this product into the Levant (INFERENCE). Speed in Syria matters.

### 2.3 Egypt's "منصتك باسمك" industry and printed codes

**What.** Dozens of vendors sell each tutor a branded platform and app:
- El-Aref [15]
- Remotely, from EGP 500 a month [16]
- QAAF, which sells video DRM [17]
- Tafra, an open-source LMS that supports "payment by receipt and top-up codes" [18]

**The mechanics that matter.**
- **Printed top-up and activation codes** sold at the centre or a stationery shop, so students without bank cards can pay.
- A moving watermark with the student's name and number.
- A limit on devices.
- Vendors admit a second phone can still film the screen [15][17].

**Why (INFERENCE).** It turns the existing offline network (centres and bookshops) into the payment rail. Fawry proved the same reference-code pattern at national scale: 166,500 cash points [stream R1-6], with prepaid plans only and no recurring payments [107].

**Copy.**
- "Hessa codes" for course access and pass activation, sold through bookshops near schools with a reseller margin.
- A watermark with the guardian's account ID. Never a minor's name in plain view.

**Avoid.**
- One app per teacher. Classplus's per-tutor apps plateaued once COVID ended [55].
- Promising DRM that cannot work.

### 2.4 Egyptian centre software: Centerix, Mova EMS, EC Teacher, Results Manager

**What.**
- QR attendance with an instant WhatsApp message to the parent [19][20]
- **Teacher revenue-share percentages** (Mova) [21]
- An offline desktop version with a monthly report portal for parents (Results Manager) [22]

Many vendors, none dominant. Much of it is custom software sold once through Mostaql [stream 5].

**Why.** Attendance → parent message → fee reminder is the core loop of every Arab centre tool [stream 5].

**Copy.**
- QR cards
- Instalment tracking
- The teacher–centre split calculated from the ledger
- Offline sync

**Avoid.** Selling it as a standalone centre product. Hessa's edge is that its centre mode connects to each teacher's own brand, private work and school work. No Egyptian vendor does that [stream 1].

### 2.5 EduFuture, تصحيحي and the Egyptian camera-OMR crowd

**What.**
- EduFuture ("the platform for teachers and centres"): print a bubble sheet, photograph the answers, get marks and reports [23].
- Kontrol: "works on any phone, uses little data, results by WhatsApp".
- Quizara, Marakez and e-Noor.
- HLT: free for 50 tests a month [25].
- تصحيحي (Saudi Arabia): marks from a photo and exports to Noor, but App Store reviews complain about accuracy [24].

**Why.** Marking is the most hated hour of a teacher's week [stream 1].

**Copy.**
- Camera OMR as a **free feature**, not the product.
- Results go straight to the guardian.
- Export to the official format (the تصحيحي → Noor lesson).

**Avoid.** Competing on OMR alone. It is a commodity [stream 8].

### 2.6 Nagwa Classes (Egypt): small groups and a prepaid wallet

**What.**
- Students top up a wallet, and each attended session is deducted from it.
- Fixed EGP prices: EGP 320 for a monthly primary maths course with 25 seats, EGP 40 for a final-revision class.
- Points give a discount on the next class [14].

**Copy.** Capped-seat small groups plus prepaid credit for online revision camps.

**Avoid.** The platform owning price and brand, which makes the teacher a supplier rather than a business owner.

### 2.7 Orcas → Baims, and Nafham → Tyro: what not to be

**What happened.**
- Orcas, a tutor marketplace with more than 1,000 tutor partners, was bought outright by Baims in January 2024 [13].
- Nafham, free crowd-sourced curriculum video, had 700K monthly uniques and even **added the Syrian curriculum**. Ad and sponsorship revenue was "the main obstacle", and Tyro bought it in 2021 [42].

**Lesson.**
- A pure one-to-one marketplace, or free content, becomes a feature inside someone else's platform.
- Round-1 evidence explains why commission on repeat lessons leaks (Homejoy; Gu & Zhu) [109].

**Copy.** Nafham's contributor leaderboard and ambassadors for the question bank.

**Avoid.** Lesson commission, and free content with no paying side.

### 2.8 Noon Academy (Saudi Arabia): open supply, curated star teachers, hybrid rooms

**What.**
- "Teachers can open a group and start teaching without waiting for any permission. If they do a great job, we then promote them" [37].
- $41M Series B in 2023. In that round's coverage, 50 star teachers were credited with teaching 6M students [35].
- Now runs hybrid classrooms (a remote star teacher plus a local facilitator in the room).
- Bought Almakhfi, a Qudurat and Tahsili exam-prep platform, in July 2026 [36].

**Copy.**
- The "open group, then promotion" ladder with visible teacher tiers.
- **A remote star teacher plus a local facilitator** for rural Syrian centres.
- An exam-prep focus.

**Avoid.** Hessa owning the teachers' demand. The star teacher's brand should stay the teacher's.

### 2.9 Classera and Madrasati (Saudi Arabia): the state's layer, and Classera is already in Syria

**What.**
- Classera: an LMS and ERP sold to ministries. $40M Series A in 2022; bought a Saudi ERP firm in 2024 [32].
- A Saudi study of 91 teachers found they use only the basic features [stream 2].
- In **November 2025 Syria's Ministry of Education started building its first national digital platform with Classera** [94].
- Madrasati has 6M+ students and 500K+ teachers registered [34]. Its question bank is teacher-contributed and **reviewed by a supervisor** [33].

**Lesson.** The state owns the system of record. Private tools win by feeding it, not by replacing it.

**Copy.**
- A peer-reviewed, teacher-contributed question bank.
- Export to whatever the ministry adopts.

**Avoid.**
- A top-down ministry sale as the entry.
- A head-on fight with the Classera platform.

### 2.10 Almentor (Egypt and UAE): a pooled revenue share

**What.** Arabic video courses funded through a pre-Series C ($10M, 2023). Instructors get **50% of subscription revenue, split by each course's share of minutes watched** [39] (search snippet).

**Copy.** A transparent pooled share for a future "Hessa Library" subscription across many teacher-creators.

**Avoid.** Demanding exclusivity and content ownership. Almentor did this in early deals.

### 2.11 QRTA and Edraak (Jordan), and Turkey's ÖBA: PD runs on credentials and donors

**What.**
- QRTA diplomas are co-signed by a university and the ministry [40]. A Canadian project is worth CA$17.6M (2024–2028) [40].
- Edraak reports 250,000+ completion certificates [41].
- ÖBA had 175,309 teachers join in its first school holiday and 8M course completions in year one, tied to an official target of PD hours [45].

**Copy.**
- Short courses scheduled in school breaks.
- Certificates co-signed by a partner.
- **Donors pay, not teachers.**

**Avoid.** Badges with no reward attached. RAND's randomized trial of micro-credentials found low engagement and no student gains [66].

### 2.12 Iraqi and Jordanian "teacher brand" apps

**What.**
- Many App Store apps for Iraqi sixth-preparatory students share one publisher (Corrsy), which looks like a white-label factory [43].
- Jo Academy claims 1.4M tawjihi students and sells lessons and past papers through in-app purchases [44].

**Lesson.** Exam-year teachers already behave like media brands and pay for their own channel.

**Copy.** A branded teacher page inside Hessa, with exam packs.

**Avoid.** Cloned per-teacher apps.

### 2.13 ClassDojo: free for teachers, paid by families

**What.**
- Free for teachers and parents. Teacher invites bring the parents.
- **ClassDojo Plus** for parents costs about $4.99 a month or $59.99 a year. It was **profitable within four months** of launching paid plans [47].
- Growth was "100% organic" [48].
- It later added Dojo Tutor, a tutoring marketplace [stream R1-4].

**Lesson.** The comms layer is the moat. The paid side is the parent, and later the district.

**Copy.**
- Free "My school" for teachers.
- The parent invite as the viral loop.
- A later optional "family plus".

**Avoid.**
- Public behaviour points, which have been criticised as shaming [48].
- Charging parents before there is clear demand. Only about 5% of ClassDojo families pay, in a far richer market [stream R1-4].

### 2.14 Plickers and ZipGrade: one phone, no student devices

**What.**
- Plickers: printed cards scanned by the teacher's phone, works offline. Pro costs about $5.99–8.99 a month (unverified) [49].
- ZipGrade: free for 100 scans a month, then $6.99 a year, more than 1M teachers, Arabic interface [50].
- Even Wayground (formerly Quizizz) added worksheet and bubble-sheet scanning in 2026 [51].

**Copy.** Hessa Cards and the Hessa Sheet for classes of 40–60 during power cuts.

**Avoid.** Designs that assume student devices (Seesaw, Google Classroom) [52].

### 2.15 Teachmint and Classplus (India): the warning about who pays

**Teachmint.**
- A free teacher app with "1M+ teachers" earned near-zero revenue.
- It pivoted to schools in 2023 [53].
- Operating revenue reached Rs 74 Cr in FY25 and **Rs 205 Cr in FY26**, mostly from a classroom hardware device [53][54].

**Classplus.**
- Its SaaS made Rs 73.9 Cr in FY24, while the Testbook test-prep business it took over made Rs 137 Cr [56].
- After COVID, tutors moved back to WhatsApp [55].

**Copy.**
- Teachers bring the product in; **institutions and exam demand pay**.
- Price centres by activity, not by seat (Teachworks: $16.49 a month plus $0.29 per student lesson [57]).

**Avoid.**
- Free at scale with no payer.
- Competing with your own teachers for students.

### 2.16 Tes and TpT: jobs and resources

**Tes.**
- Claims 13M+ educators in its community.
- Schools pay a yearly "Staff Management" bundle: unlimited job ads, applicant tracking, CPD [61].
- Onex bought it with about US$360M of equity committed [61].

**TpT.**
- 300+ seller-millionaires, but the **average** seller earns low single-digit thousands a year [62].
- 2026 terms: Basic sellers keep 55%, Exclusive sellers 77.5% (unverified) [63].

**Edmodo's warning.** Over 100M users, about $1M revenue (2017), and shut down with five weeks' notice [64].

**Copy.**
- Jobs, substitutes and resources tied to institution payments.
- Resources aligned to one national curriculum.

**Avoid.**
- Promising creator income.
- Raising take rates on small sellers.
- Free networks with no paying side.

### 2.17 Shopify and Toast: how one habit becomes an ecosystem

**Shopify (FY2025).** $11.6B revenue, of which **$8.8B came from merchant solutions** against $2.8B from subscriptions. Shopify Payments processed 65.6% of GMV [67].

**Toast (FY2025).** 164,000 locations, ARR above $2.0B, a fintech take rate of 58 basis points, SaaS net retention of 109% [68].

**Lesson.** The subscription is the entry point. Money moving through the platform and modules sold to a captive daily user are the business.

**Copy, in Syria's form (INFERENCE).**
- Without card rails, Hessa's "payments layer" is the **record plus codes plus cross-border collection**.
- Go very deep in one profession.

**Avoid.**
- Non-core physical operations. Shopify sold its fulfilment network (background).
- Acquisitions that never get integrated (Byju's) [70].

### 2.18 The diaspora models: NaTakallam and Studio Arabiya (with Preply as the foil)

**What.**
- NaTakallam: Syrian displaced tutors teaching Arabic over video. Clients pay about $16–20 an hour; partners earn $11–60 an hour [73].
- Studio Arabiya: from $55 a month, claims 50,000+ students [74].
- Al Kunuz: €25–30 a month [75].
- Preply keeps 100% of the trial lesson and 33% falling to 18% after that [72].

**Copy.** Sell diaspora parents a **monthly outcome** ("my child reads Arabic"), in a Syrian accent with a Syrian framing.

**Avoid.**
- Preply-style commission.
- Building payouts before the rails are real.

---

## 3. The ecosystem map: twelve modules on one foundation

**Foundation, M0: Hessa ID and the curriculum graph.**
- One account per person (teacher, guardian, student, assistant, institution admin), with role-scoped workspaces.
- A **Syrian curriculum graph**: grade → subject → unit → lesson → objective, versioned by edition (2025–26 revisions).
- Guardian links for minors, carried across every module.
- Complexity: **L**.
- This is the defensive asset that foreign competitors will not have (INFERENCE) [stream 7].

Each module below lists: jobs-to-be-done (JTBD), features, the model it copies, who pays, data in and out, minor safety, and build size (S/M/L/XL).

### M1. مكتبي: Teacher business OS (exists, to deepen)
- **JTBD:** "Know my day, record attendance and money in one sentence, and never ask a parent for money myself."
- **Features:**
  - Today's features: My day, voice intents, attendance, recurring plans, group lessons, ledger, reminders, income reports, ratings.
  - New:
    - **Workspaces** (private, school, centre, online) on one calendar.
    - Bring-your-own-students import by voice or a pasted list.
    - Season passes.
    - Offline-first sync.
    - One-tap export (the Edmodo lesson [64]).
- **Model:** TutorBird and Teachworks back offices [stream R1-1]; Khatabook and OkCredit "record, remind" [111].
- **Who pays:** Free up to 5 private students. Pro at about $5 a month, sold as prepaid term or season passes [107].
- **Data out:** attendance and ledger → M6 reports, M11 verified hours, M12 centre statements, M7 money.
- **Data in:** schedule from M12, sales from M8.
- **Safety:** Already compliant. Offline entries are append-only on the device too.
- **Complexity:** M (deepening).

### M2. استوديو التحضير: Teaching studio (Arabic AI prep on the Syrian curriculum)
- **JTBD:** "Give me tomorrow's lesson plan, a worksheet and a quiz for *this* lesson in *this* curriculum, printable, in 30 seconds."
- **Features:**
  - One-tap templates: lesson plan, worksheet, quiz, exam with A/B versions and mark distribution, homework, answer key.
  - Output is structured JSON rendered as an RTL PDF. Voice intent: "حضّرلي مذاكرة رياضيات تاسع الوحدة التالتة".
  - Edits are saved to a personal bank.
  - **Maths and physics answers are re-computed before display**, and "review before sending" is the default [stream R1-3].
- **Model:**
  - MagicSchool's task-named buttons [stream R1-3] and Oak's Aila, grounded in a national corpus. Aila saved 49 minutes a week with no loss of quality [104].
  - The EEF ChatGPT trial cut planning time by 31% [103].
- **Who pays:**
  - Free: a small generation quota (10 a month).
  - Pro: 100 a month. Pro+ and centres: more.
  - Cost is well under $0.01 per generation on a Flash-class model (INFERENCE, prices unverified) [stream 8].
- **Data in:** curriculum graph (M0).
- **Data out:** questions to M3 and M10, plans to M4.
- **Safety:** Generation needs **no student data at all**. It uses the curriculum node plus the template only.
- **Provider access:** The binding constraint. Gemini became reachable in Syria in September 2026 [100]. Keep the multi-provider `AiRouter` with an open-weights fallback [125].
- **Quality risk:** Low-resource language output degraded badly in India (96% of Kannada plans needed changes) [127]. Benchmark 30 Syrian curriculum prompts before launch.
- **Complexity:** L. The curriculum spine is about 4–6 weeks for 2 subjects; the generator plus RTL maths PDF is 4–6 weeks [stream 8].

### M3. صحّحلي بحصّة: Assessment and marking (the Sahahly module)
- **JTBD:** "Mark 60 papers tonight, tell every parent what it means, and tell me what to reteach."
- **Features:**
  - **Hessa Sheet:** printed RTL bubble sheet with a QR code that holds the exam and the student's local code, never a name. **On-device scanning** with classical computer vision, offline.
  - **Hessa Cards:** Plickers-style cards for device-free classrooms.
  - Item analysis by question and curriculum objective. A weakness map.
  - Phase 2: **assisted correction** of short answers. The image is cropped on the device to the answer box and the name area is cut. AI suggests a mark; the teacher confirms. Opt-in per teacher.
  - **مساعد حصّة:** a marketplace of vetted assistants who mark written answers and prepare reports in exam season, inside the teacher's account.
  - Grades are append-only records: corrections are new entries.
- **Model:** Sahahly [1], EduFuture [23], ZipGrade [50], Plickers [49], Gradescope's "confirm the groups" [stream R1-3].
- **Who pays:**
  - Free for 1 class or 100 scans a month. Unlimited on Pro.
  - The human assistant service is sold per batch: about $10–15 per 100 written papers (INFERENCE, to price in pilots). Hessa keeps 25–30% and the assistant is paid in cash or Sham Cash through the ledger.
  - Institutes buy "mock-exam campaigns".
- **Data in:** exams from M2 and M10.
- **Data out:** grades to M4, M6, M5, M12. Anonymised item statistics to M2.
- **Safety:**
  - OMR never leaves the device. No minor's image goes to an AI provider with identifiers.
  - Assistants work inside the teacher's account: they never see phone numbers, the guardian sees everything they send, and every action is logged.
- **Complexity:** L. OMR is 4–8 weeks and must be validated on cheap Android phones under poor light [stream 8]. Assisted correction is XL and deferred until Arabic handwriting is benchmarked.

### M4. صفّي: Class and school mode (for school teachers)
- **JTBD:** "Run 3 classes of 60 with no devices: attendance, marks, term averages, the register for the administration, and one message to all parents."
- **Features:**
  - Class lists by photo or paste.
  - Fast attendance by exception ("all present except…").
  - Gradebook with voice entry ("أحمد ١٧ من ٢٠") and scans from M3.
  - Term averages in the Syrian ministry format. PDF and Excel export.
  - Lesson-prep book (دفتر التحضير) fed by M2.
  - Behaviour notes, private only: never public points.
  - Broadcast-plus-reply to class guardians. No group chat [stream R1-4].
- **Model:** ClassDojo's free teacher tier [47]; تصحيحي's export to the official system [24]; EC Teacher's prep book [20].
- **Who pays:** **Free forever for the school teacher.** This is the acquisition channel. Private schools pay through M12.
- **Data in:** M3 grades, M2 plans.
- **Data out:** guardians into M6 (school channel only). Verified teaching to the M11 passport (counts only).
- **Safety and conflict-of-interest guardrail (required):**
  - The school workspace **never** shows tutoring offers to that teacher's own pupils' families.
  - School class data is **never** used for private marketing or for M8 audiences.
  - Guardians reached through school stay in a separate channel [stream 3].
  - This protects Hessa if a ministry partnership comes up, and keeps it off the "favoritism" stories [87].
- **Complexity:** M.

### M5. تطبيق الطالب: The student app (guardian-linked)
- **JTBD:** "See my homework, practise what I got wrong, and get ready for the exam, without a stranger reaching me."
- **Features:**
  - Homework list from lesson notes.
  - **Spaced re-quizzing**: missed questions come back on day 2 and day 7.
  - Exam countdowns.
  - Downloaded revision packs for offline use.
  - A **hint-only AI** much later, and only if it can run without minor data reaching a provider.
- **Evidence:**
  - Retrieval practice g ≈ 0.5–0.7 [121].
  - Spacing g ≈ 0.74, and 0.28 in maths [stream R1-9].
  - Unguarded GPT-4 left students 17% *worse* on the exam taken without AI; a hint-only tutor largely removed that harm [106].
- **Model:** Nagwa's teacher-assigned loop [stream R1-9]; Tarteel for practice between lessons [76].
- **Who pays:** Nobody directly. It raises the value of the teacher's subscription and of M8 sales.
- **Data in:** M3 errors, M2 questions.
- **Data out:** completion and mastery to M6 and the teacher.
- **Safety:**
  - Linked guardian required for minors.
  - No peer chat. No public leaderboards. No phone numbers.
  - Quiz results only to the teacher and guardian.
  - Shared-device login (a family phone) is supported.
- **Complexity:** L.

### M6. دفتر العيلة: Parent and family notebook
- **JTBD:** "Know, without asking, whether my child attended, what they learned, how they scored and what I owe, across every teacher, school and centre."
- **Features:**
  - One family view across all workspaces, each kept separate.
  - The post-lesson note.
  - Weekly digest, capped at about 3 touches a week [stream R1-4].
  - **Monthly "beyond the grade" report**: attendance, marks trend, weak units, the next month's focus, and the balance kept separate and polite.
  - Read receipts for the teacher.
  - "Add another child or another subject" for repeat matching.
  - Delivery ladder: push → SMS or WhatsApp link → the teacher's own share sheet.
  - Voice notes for low-literacy parents (Botswana: SMS alone had no effect, SMS plus calls did) [stream R1-4].
- **Model and evidence:**
  - Bergman & Chan: 32,000 texts for $63, fewer course failures [101].
  - Kraft & Rogers [102]. ClassDojo [47]. Brightwheel's money-in-a-trusted-context [123].
- **Who pays:** Free. Later, maybe a "family plus" (yearly record, multi-child dashboard, extra guardians), only if demand shows up.
- **Data in:** everything. **Data out:** repeat matching into M8 and discovery; payment confirmations into M7.
- **Safety:** This module *is* the guardian-visibility rule made visible.
- **Complexity:** M.

### M7. المصاري: Money (ledger, codes, invoices, cross-border, and later partners)
- **JTBD:** "Get paid in cash, Sham Cash, a code or dollars, with one honest record that both sides trust."
- **Features:**
  - Append-only ledger (exists). Printable and QR receipts.
  - Instalment schedules ("دفعتين/ثلاث").
  - A **cash income certificate** from the ledger, which the teacher shares with consent.
  - **Hessa codes:** prepaid cards sold through ambassadors and bookshops. Used for Hessa's own passes, and later as vouchers for teachers' digital products.
  - A Sham Cash "pay" deep link to the *teacher's* wallet, confirmed by voice.
  - Optional USD reference rate on each entry.
  - Later: cross-border collection through a licensed partner (M9). Teacher micro-advances **only** with a licensed lender and 12+ months of history.
- **Model:** OkCredit "record, remind, pay" [111]; Fawry codes [107]; Toast and Shopify capital, adapted [67][68].
- **Who pays:** Included in Pro. Reseller margin on codes 10–20% [stream R1-6]. Cross-border fee paid by the family (M9).
- **Regulatory line:** CBS Decision 1124 (August 2026) requires a licence for payment and e-money operators [108].
  - **Hessa may sell its own passes as merchant of record.**
  - It must not hold or move funds between parents and teachers without a licensed partner.
  - This shapes M8 and M9.
- **Safety:** Payment prompts go to guardians only. Codes never carry a child's name.
- **Complexity:** M for codes; L for the cross-border partner integration.

### M8. منصّتي: Teacher brand and storefront ("Shopify for teachers")
- **JTBD:** "One link that makes me look professional, sells my revision packs and camps, and brings new families."
- **Features:**
  - Public page `hessa.app/t/name` (exists in the PRD as H-P4).
  - **Verified** lesson counts, ratings and passport badges.
  - Products:
    - PDF packs and past-paper solutions
    - Audio-plus-whiteboard mini-courses
    - **Revision camps** with capped seats and a waiting list
  - Access by Hessa code, Sham Cash or cash recorded in the ledger. Watermark with the buyer account ID.
  - Import links from Telegram and YouTube.
- **Model:** Egyptian "منصتك باسمك" [15][16]; Nagwa capped groups [14]; Noon's open group then promotion [37]; Iraqi white-label apps [43]; Kajabi and Podia, as a warning about demand [110].
- **Who pays:**
  - Basic page on Pro. Full store on Pro+ (about $12 a month).
  - **10% fee on digital product sales**, capped and transparent. **0% on lessons, always.**
  - Bookshop resellers keep their margin.
- **Regulatory design:** At launch the teacher is the seller. Hessa issues and validates codes as software, and the money goes teacher ↔ bookshop or teacher ↔ family. Hessa invoices its 10% as a software fee. Hessa only collects on the teacher's behalf through a licensed partner [108] (INFERENCE; needs legal review).
- **Data in:** passport (M11), content (M2, M10).
- **Data out:** sales to the ledger, new families to M6.
- **Safety:**
  - Minors buy through a linked guardian.
  - No student names in reviews or sales lists.
  - School-workspace guardians are never targeted (the M4 guardrail).
- **Complexity:** L.

### M9. حصّة أونلاين: Hessa Online (diaspora and returnees)
- **JTBD:** For families abroad: "Arabic, Quran or Syrian-curriculum catch-up for my child, from a Syrian teacher, paid by card." For the teacher: "Earn in dollars at night."
- **Features:**
  - **A light classroom**: Opus audio at 16–32 kbps, a whiteboard that sends strokes rather than video, a photo of the notebook, video off by default.
  - Recordings stored as audio plus strokes (a few MB).
  - An asynchronous voice-note mode inside Hessa (the Jusoor model [77]).
  - Profiles in EUR, TRY and USD. A "returnee catch-up" category.
  - Monthly outcome plans.
- **Market:**
  - 915,840 Syrian nationals in Germany (June 2026) [78].
  - About 2.25M under temporary protection in Turkey [79].
  - About 59,000 children in Arabic mother-tongue tuition in Sweden [80].
  - Syria suspended the complementary exam for recognising foreign certificates, and issued admission rules for returnees [84].
  - 1.67M returnees by May 2026 [117].
- **Rails:**
  - Visa and Mastercard processed Syria's first international card payments in August 2026 [81].
  - nsave offers Syrians USD accounts [82].
  - PayPal, Wise, Payoneer and Stripe are reported unavailable (unverified).
- **Model:** NaTakallam [73]; Studio Arabiya [74]; Noon's hybrid star teacher [stream 4].
- **Who pays:**
  - Teacher on Pro+ (Online included). **No lesson commission.**
  - The family pays a 5–7% collection fee covering the partner PSP and FX (INFERENCE).
  - Suggested price band $8–15 an hour [stream 4].
- **Data:** attendance into M1, recordings into M8 courses, money into M7 with the FX rate.
- **Safety:**
  - The guardian must be linked **before the first lesson**.
  - All calls happen inside Hessa. No phone numbers.
  - **No recording of minors by default.** Stroke-plus-audio recordings only with guardian consent, kept under the teacher's control.
- **Complexity:** XL (real-time audio plus cross-border money). Partner, don't build: an existing open-source real-time stack and a licensed PSP (INFERENCE).

### M10. سوق الأوراق: Content marketplace between teachers
- **JTBD:** "Find a great revision sheet for unit 4 that someone already tested. Earn a little when mine is used."
- **Features:**
  - Worksheets, exam models and lesson plans tagged to the curriculum graph and edition.
  - "Used by N teachers" counts.
  - Peer review by subject leads, Madrasati-style [33].
  - Contributor leaderboard and credits (Nafham [42]).
  - Sharing is opt-in from the M2 personal bank.
- **Who pays:** Buyers (teachers and centres) per item or pack. **The author keeps 80%.** Credits can pay for the author's own Pro pass.
- **Honesty rule:** Show expected earnings honestly. TpT's average seller earns little [62].
- **Data:** feeds M2 and M3; builds the M11 passport.
- **Safety:** Uploads are checked for student names and faces (heuristics plus human review). Ministry past-paper copyright needs a legal check (unverified) [stream R1-9].
- **Complexity:** M.

### M11. مهنتي: Career, PD and community
- **JTBD:** "Prove I'm good, find better work, get cover when I'm sick, keep up with the curriculum, and know if I'm undercharging."
- **Features:**
  - **Teacher passport** (جواز المعلّم): verified teaching hours from attendance, reliability, ratings, badges, sample work, and a QR card for offline use. **Portable**: the teacher owns and exports it.
  - **فرص**: jobs from centres and private schools; same-day **substitutes**; assistant hiring (feeds M3).
  - **تطوير**: 5–10-minute audio-first courses (the new curriculum, assessment, psychosocial support, running a tutoring business). Completion needs evidence of practice. Certificates co-signed by partners.
  - **حلقات**: moderated circles by subject and governorate, with a weekly pinned item and an exam "war room". Verified teachers only, to fight forged links [stream 6].
  - **حقّي**: an anonymous benchmark of tutoring rates (opt-in, k-anonymity), plus plain explainers on pay decrees. Politically neutral, given contested union activity [91].
- **Model:** Tes [61], Swing (a placement fee per filled cover) [65], QRTA, Edraak and ÖBA [40][41][45], with RAND's warning [66].
- **Who pays:**
  - Institutions: job posts (about $5) or a yearly unlimited plan.
  - Substitute placement fee (about $3, paid by the institution).
  - **Donors and NGOs sponsor PD** (UNICEF trained 26.5K teachers by mid-2026 [90]; the ministry trained 331,435 [89]).
  - Teachers: optional premium certificates.
- **Data:** verified hours from M1, M3 and M4; tiers feed ranking in M8 and M12 hiring.
- **Safety:** Adults only. No student contact through circles. Substitute handover needs guardian consent for minors.
- **Complexity:** L (all parts); the passport alone is S–M.

### M12. حصّة معهد / مدرسة: Centres, institutes and private schools
- **JTBD:** For a centre: "Collect every instalment, end payout disputes, prove to parents their child attended, and sell results."
- **Features:**
  - Rooms and timetables with clash detection.
  - Teachers linked by invitation, **keeping their own accounts**.
  - Reception role.
  - **QR student cards** that work offline.
  - Instant guardian arrival and absence alerts.
  - Instalments. Cash-box shift close.
  - **Payout rules**: percentage, per student, or room rent, with statements.
  - Mock-exam campaigns and rank tables (M3).
  - Branded centre page (M8).
  - Hybrid remote-teacher rooms (M9).
- **For private schools later:** a light SIS (class lists, Syrian mark scheme, report cards, fees, evening sessions [93]).
- **Model:** Centerix and Mova [19][21]; Teachworks pricing by activity [57]; TutorCruncher [58]; Noon hybrid [stream 4]; OpenEduCat's offline Syria pitch [59].
- **Portability rule:** The teacher owns her passport and her own students' history (guardian consent required to move a student). The centre owns its books. Nothing is deleted. This is why teachers will *push* centres onto Hessa, the opposite of Classplus lock-in [stream 5].
- **Who pays (INFERENCE, to validate in 10 interviews):**
  - Free up to 2 teachers and 30 students.
  - **About $20–25 a month** for a typical institute (5–15 teachers, 100–300 students), with unlimited teachers, or about $0.10 per active student per month.
  - Exam-season add-ons raise it to about $50.
  - Private schools: about $1 per student per year (minimum about $150).
  - Public schools: free, or donor-funded.
- **Market caveat:** Private schools are only about 3–6% of Syrian schools [60].
- **Safety:**
  - Staff never see minors' numbers.
  - QR cards carry a code only.
  - Every channel is visible to the guardian.
- **Complexity:** L for centres; XL for schools.

---

## 4. The flywheel and the shared layer

**How the modules feed each other (INFERENCE):**

1. **Free school mode (M4) and free OMR (M3)** bring school teachers in alone, because they save hours on 60-student classes.
2. Their exams and grades flow to guardians (M6), which builds trust in Hessa's name across whole neighbourhoods.
3. The same teacher's private work runs on M1. They upgrade to Pro for unlimited students, reminders and reports. The money record grows.
4. Lessons logged → **verified hours in the passport (M11)** → higher tier → better ranking in discovery and the storefront (M8) and in centre hiring (M12).
5. Teachers who teach at an institute pull it onto M12. The institute brings its other 5–20 teachers. Each of them also tutors privately (back to step 3).
6. Prep (M2) and marking (M3) build personal banks. Opt-in sharing fills the marketplace (M10). Item statistics improve generation quality.
7. Exam season: mock-exam campaigns (M3 with M12), revision camps and packs (M8), and codes sold in bookshops spread the Hessa brand physically.
8. Online (M9) lets the best of them earn hard currency. That makes the subscription obviously worth it, and word of mouth runs through teacher Telegram groups.
9. Donors fund PD (M11), which lifts tiers and lets Hessa reach public-school teachers at no cost to them.

**Dependency graph:**

```mermaid
graph TD
  M0[M0 Hessa ID + curriculum graph + guardian links] --> M1[M1 Business OS]
  M0 --> M2[M2 Teaching studio]
  M0 --> M4[M4 School mode]
  M0 --> M11[M11 Career, PD, community]
  M2 --> M3[M3 Assessment & marking]
  M4 --> M3
  M3 --> M6[M6 Family notebook]
  M1 --> M6
  M1 --> M7[M7 Money: ledger, codes]
  M3 --> M5[M5 Student app]
  M6 --> M5
  M1 --> M11
  M3 --> M11
  M11 --> M8[M8 Storefront & brand]
  M7 --> M8
  M2 --> M10[M10 Content marketplace]
  M10 --> M8
  M1 --> M12[M12 Centres & schools]
  M3 --> M12
  M7 --> M12
  M11 --> M12
  M8 --> M9[M9 Hessa Online]
  M7 --> M9
  M12 --> M9
```

**The shared identity and data layer.**

- **One teacher, many hats.**
  - A single Teacher identity owns many Workspaces (private, school:<id>, centre:<id>, online).
  - Each workspace has its own students, ledger account and permissions.
  - The calendar, question bank, passport and profile are shared.
- **Portable reputation.**
  - The passport aggregates **counts and rates only**: hours taught, attendance reliability, note rate, ratings, PD, contributions.
  - Counts come from every workspace, but no student-level data crosses workspaces.
  - The teacher can export it. It is "verified" only while the history lives in Hessa, which makes it sticky without coercion [stream R1-10].
- **Guardians as first-class identities.**
  - One guardian sees all of a child's teachers, but each workspace is a separate channel.
  - A school class channel never merges with a private-tutoring channel.
- **Shared reference data:** the curriculum graph, the price benchmark (aggregated, opt-in) and item statistics (anonymised).
- **Safety at the data layer:**
  - Minor PII is never in an AI payload. Masking happens on the device.
  - Every ledger, grade and payout table is append-only.
  - Assistant and staff roles inherit the guardian-visibility rules.
  - Audit logs on every staff action.

---

## 5. The teacher's week in the full ecosystem (Ms. Rana, Homs)

**Saturday.**
- Before school, Rana opens "My day". It shows three school periods and four private lessons in one timeline, coloured by workspace.
- In 9B she runs a five-question check with Hessa Cards. One sweep of her phone records 58 answers.
- The gradebook marks objective 3 (الممنوع من الصرف) as weak for 40% of the class.

**Saturday evening.**
- She says "حضّرلي ورقة عمل على الممنوع من الصرف لتاسع، عشرين سؤال، ونسخة أسهل".
- She edits two questions and prints 60 copies at the bookshop, which also sells Hessa codes.

**Sunday.**
- Her private group meets.
- After the lesson she dictates one line per student. The app drafts polite MSA notes, and she confirms the card.
- Two guardians get a balance line inside the note. "Hessa asks, not me."
- One pays at once by Sham Cash. She confirms by voice: "سلمى دفعت ٤٠٠".

**Monday.**
- A circle post: the ministry's new grammar unit order for term 2, verified by a subject lead.
- She listens to a 7-minute PD episode on the bus, sponsored by an NGO, and uploads her worksheet as evidence. The badge goes onto her passport.

**Tuesday.**
- A centre in Al-Waer posts an evening Arabic slot for ninth grade.
- Her passport (312 verified hours, 96% note rate) puts her top of the list. She accepts, and the centre's timetable appears in her calendar as a third workspace.

**Wednesday.**
- Term mock exam: 180 school papers.
- She scans the multiple-choice section on the device.
- For the written section she books a Hessa assistant batch ($25 for 180 papers, illustrative). The papers are cropped to answer boxes, with no names. They come back marked by Thursday night.
- Term averages export as a PDF in the administration's format.

**Thursday.**
- Her storefront has sold 14 "تأسيس نحو تاسع" packs through codes this month, all to her *private* families and centre students. Hessa's guardrail keeps it invisible to her school pupils' families.
- A family in Gaziantep books two online lessons a week for a returnee son, paid in lira through the partner.

**Friday.**
- The weekly digest tells her she earned 22% more this month than last.
- The rate benchmark shows she charges below the Homs median for ninth-grade Arabic. She raises her price for new students.
- She has not opened her paper notebook in six weeks.

---

## 6. Business model

### 6.1 Revenue streams by module

| Module | Who pays | Mechanism |
|---|---|---|
| M1 Business OS | Teacher | Pro pass (~$5/mo, prepaid term or season) |
| M2 Studio | Teacher | Generation quotas by tier |
| M3 Assessment | Teacher, centre | Free OMR; **assistant batches** (Hessa keeps 25–30%); mock-exam campaigns |
| M4 School mode | Nobody (teacher) / private school via M12 | Acquisition |
| M5 Student app | (Teacher via tier) | Retention |
| M6 Family | Nobody now; optional family plus later | Trust and viral loop |
| M7 Money | Teacher (in Pro); families on cross-border | Code reseller margins are a cost; FX and collection fee |
| M8 Storefront | Teacher (Pro+) + **10% on digital sales** | Never on lessons |
| M9 Online | Teacher (Pro+) + **family 5–7% collection fee** | No lesson commission |
| M10 Marketplace | Buyer; **Hessa keeps 20%** | Credits pay passes |
| M11 Career/PD | Institutions (jobs, subs), **donors (PD contracts)** | Per post, per placement, sponsorship |
| M12 Centres/schools | Institution | Flat plus activity pricing; exam add-ons |

### 6.2 Pricing tiers (INFERENCE, to validate)

| Tier | Price | Includes |
|---|---|---|
| **Free** | $0 | Unlimited school classes (M4), OMR for 1 class or 100 scans/mo, 5 private students, notes, passport, circles |
| **Pro** | ~$5/mo; sold as term pass ~$20 or exam-season pass ~$22 | Unlimited private students, ledger reminders, monthly reports, 100 AI generations, unlimited OMR, basic page, export |
| **Pro+** | ~$12/mo; season pass ~$50 | Full storefront and codes, Hessa Online, 2 assistant seats, larger AI quota, priority ranking |
| **Centre** | Free ≤2 teachers and 30 students; ~$20–25/mo up to 300 students, unlimited teachers; then ~$0.10/active student; exam add-on ~$25 | M12 plus mock exams and branded page |
| **School** (private) | ~$1/student/year, min ~$150 | Light SIS, report cards, parent channel |
| **Public school / directorate** | Free or donor-funded | Read-only PD tracking, school-mode bundles |

**Take rates.**
- 0% on lessons, everywhere.
- 10% on storefront digital products.
- 20% on the teacher-to-teacher marketplace (author keeps 80%).
- 25–30% on human assistant batches.
- 5–7% collection fee on cross-border payments, paid by the family.

These sit well below Preply's 18–33% plus the trial lesson [72], TpT's Basic 45% [63], and Classplus's reported ~15% [55]. Nothing is deleted when a teacher downgrades; only new items are locked.

### 6.3 Revenue projection: why the ecosystem fixes the subscription-only problem

Round 1 found that a ~$5 teacher subscription collected in cash cannot carry the studio. Three facts drive that:
- Micro-business SaaS churns about 3–9% a month [stream R1-5].
- Collection through agents costs 10–20% [stream R1-6].
- Most free users never pay (OkCredit: 24M registered, about 550K transacting daily) [stream R1-8].

The table below is **illustrative INFERENCE**. Every input is an assumption. It shows the shape, not a forecast.

| | Year 1 (2027) | Year 2 (2028) | Year 3 (2029) |
|---|---|---|---|
| Active teachers (all workspaces) | 2,000 | 8,000 | 20,000 |
| Paying Pro (avg effective $4/mo after passes) | 500 → **$24k** | 1,800 → **$86k** | 4,000 → **$192k** |
| Paying Pro+ (avg $10/mo) | 50 → $6k | 400 → $48k | 1,200 → $144k |
| Centres (avg $25/mo × 10 months) | 20 → $5k | 150 → $38k | 500 → $125k |
| Private schools | 0 | 10 → $3k | 60 → $20k |
| Storefront GMV × 10% | $40k → $4k | $400k → $40k | $1.5M → $150k |
| Online GMV × 6% | 0 | $300k → $18k | $1.5M → $90k |
| Assistant batches (Hessa share) | $3k | $25k | $80k |
| Marketplace (20%) | 0 | $5k | $25k |
| Jobs and substitutes | 0 | $8k | $35k |
| Donor and NGO PD contracts | $0–20k | $60k | $150k |
| **Total** | **~$45–65k** | **~$330k** | **~$1.0M** |
| Subscription-only (Pro + Pro+) | $30k | $134k | $336k |

**How to read it.**
- By Year 3, subscriptions are about one third of revenue. The rest comes from institutions, money flows (storefront, online), services (marking), and donors.
- That mirrors Shopify (subscriptions about 24% of revenue [67]) and Teachmint, where revenue arrived only after institutions paid [53].
- Year 1 is still thin. The studio needs runway or a grant through 2027 (see Decisions).
- **Sensitivity:** If Online and storefront GMV come in at a third of plan, Year 3 falls to about $850k. If centres come in at half, it falls to about $940k. The ecosystem is diversified enough that no single line decides survival. The subscription-only line does decide it, which is the round-1 problem.
- For scale: a 12–15-person Syrian team costs an amount we have not sourced. Validate it against Barada Labs' actual payroll.

---

## 7. Go-to-market

### 7.1 The first 1,000 teachers (season 2027)

1. **Narrow and dense.**
   - Damascus first: 3 neighbourhoods (for example Mezzeh, Midan, Jaramana).
   - Ninth grade and baccalaureate. Maths, physics, Arabic and English.
   - Then Homs and Aleppo.
2. **15 paid "Hessa ambassador" teachers.**
   - Respected maths and physics tutors, each also a school teacher.
   - Paid per teacher **still active after 30 days**, to avoid coerced sign-ups [stream R1-8].
   - Code of conduct: never take the teacher's phone; never collect students' numbers.
3. **20-minute in-person onboarding.**
   - Import existing students, set the schedule, send the first reminder and the first report together.
   - The Guadalajara trial found onboarding support beat free devices with training [stream R1-8].
4. **Lead with marking, not the marketplace.**
   - "Mark your mock exam with your phone in 10 minutes, free" is the hook for school teachers.
   - The private workspace converts them later.
5. **Teacher-to-teacher referral:** a free month for both, after the new teacher's first 5 recorded lessons (the Google Pay pattern).
6. **Guardian count as the demand side:** 1,000 teachers × about 8 guardians each ≈ 8,000 families, without paid ads [stream R1-8]. Adding school classes multiplies that by 50+ per class.

### 7.2 School entry, bottom-up through teachers

- **No principal permission is needed.** M4 is the teacher's own tool (the ClassDojo playbook [47]).
- **"School champion" ambassadors.** One teacher per school runs a 15-minute demo in the staff room during mock-exam week.
- **Feed the system of record.**
  - Exports in the administration's format.
  - Later, an export hook to the ministry platform built with Classera [94]. Never position against it.
- **The guardrail sells itself.** "Hessa never markets your private lessons to your school pupils" makes Hessa safe for principals and directorates.
- **Donors as the bridge to public schools.** Offer the World Bank education recovery project (P515981, about $65M, board vote 17 December 2026 [118]) and UNICEF teacher programmes [90] free PD delivery and completion reports through M11.

### 7.3 The Egyptian centre playbook, adapted

- **Enter through teachers already on Hessa.** When 3 or more of an institute's teachers log centre lessons in their private workspace, prompt: "invite your centre to see attendance automatically."
- **Lead with money:** "the app pays for itself if it recovers one unpaid instalment a month" [stream 5].
- **Supply the kit.** Printed QR cards, a reception phone set-up, and a one-screen secretary mode.
- **Use the centre as the code channel.** Centres sell Hessa codes for teachers' packs and for Hessa passes, and keep a margin. This is the Egyptian activation-card network [15][16].

### 7.4 Exam-season campaigns (the growth calendar)

- **February to March: "امتحان تجريبي على مستوى سوريا".**
  - A national ninth-grade and baccalaureate mock exam built from the peer-reviewed bank.
  - Printed by participating centres and teachers. Marked by Hessa Sheet and assistant batches.
  - Every student gets a private rank band (never public for minors).
  - Every teacher gets a weakness map.
- **April to May: revision camps and packs** (M8), with bookshop codes.
- **June to July: exam-shutdown mode.**
  - Mobile internet was cut on exam mornings in 2025 [98].
  - Queue notifications to wait out the cuts. Offline packs.
- **August to September: back-to-school.** Free school-mode onboarding, the curriculum-change PD sprint, and teacher passes sold as "the whole year".
- **Recurring:** a weekly "exam tips" digest co-produced with admins of existing teacher Telegram and Facebook groups. Partner with them; don't compete [stream R1-10].

---

## 8. Phased build path (about 30 months, ambitious but sized for a small studio)

**The wedge is "the marking hour."** It is the one job that the private tutor, the school teacher and the centre all share. It is the most hated hour of the week [stream 1]. It is what Sahahly and EduFuture lead with. And it needs no student devices and no payment licence.

### Phase 0: Launch the core (now to March 2027, months 0–3)
- Ship v1 as planned (M1 core, M6 notes) for the 2027 season.
- Add:
  - bring-your-own-students
  - **Hessa codes for passes** (ambassadors and bookshops) plus Sham Cash reference transfers
  - the monthly guardian report
  - one-tap export
- Start in parallel:
  - **the curriculum spine for 2 subjects** (maths and Arabic, grades 9 and 12)
  - founder interviews: 10 teachers, 10 school teachers, 10 centre owners, 5 bookshops

### Phase 1: The wedge (months 3–9, March to September 2027)
- **M3:** on-device Hessa Sheet and Hessa Cards; item analysis; results to guardians.
- **M2 MVP:** generator plus RTL PDF, maths answer checking.
- **M4 lite:** class lists of 60, gradebook, Syrian term format, export, broadcast.
- **Workspaces in M0** (private and school) with the conflict-of-interest guardrail.
- **M11 seed:** the passport (verified hours) and 3 pilot circles.
- **Why first:** school teachers adopt alone, it brings 50+ guardians per class, and it creates the exam and grade data the later modules use.
- **Exit test:**
  - 1,500 active teachers
  - 40% of them have scanned at least one exam
  - 25% of school-mode users have opened a private workspace

### Phase 2: Money and institutions (months 9–18, October 2027 to June 2028)
- **M12 centres:** QR cards, instalments, payout rules, guardian alerts, offline.
- **M8 storefront plus teacher-product codes**, with legal review against Decision 1124 [108].
- **M5 student app v1:** homework, spaced re-quizzes, offline packs.
- **M3 مساعد حصّة pilot:** 20 vetted assistants in Damascus, marking only cropped answer images with no identifiers.
- **First national mock exam** (February 2028).
- **M11:** jobs, substitutes, and the first donor-sponsored PD course.
- **Exit test:**
  - 150 paying centres
  - storefront GMV of $30k a month in exam season
  - assistant batch gross margin above 25%

### Phase 3: Online and the network (months 18–30, July 2028 to June 2029)
- **M9 Hessa Online** with a licensed cross-border partner (Gulf or Turkish PSP, or nsave-type) [82]. Light classroom. Returnee catch-up category.
- **M10 marketplace** with peer review and an 80/20 split.
- **M12 schools:** a light SIS for private schools.
- **M3 assisted correction:** only after an Arabic handwriting benchmark passes.
- **M11:** the rate benchmark; certificates co-signed with partners.
- **Exit test:**
  - 20,000 active teachers
  - non-subscription revenue above 60%

### Phase 4: Optional (months 30–36)
- Micro-advances with a licensed lender, based on ledger history and teacher consent only.
- Public-school directorate pilots through donors.
- Syrian-curriculum communities abroad (Turkey, Lebanon, Jordan).

### Partner or copy, don't build
| Need | Approach |
|---|---|
| Real-time audio | Existing open-source WebRTC stack (INFERENCE) |
| OMR | OpenCV or ML Kit on the device |
| LLMs | Gemini and others through `AiRouter`, with an open-weights fallback (ALLaM, Jais or Qwen) [125] |
| Cross-border and e-money | Licensed PSP or wallet partner. Never a Hessa wallet [108] |
| PD content | License or link from Edraak and UNICEF where allowed [41][90] |
| Printing | Bookshop and centre network |
| Video hosting | Avoid. Audio plus strokes only |

### Team and hiring (INFERENCE)
| Phase | Size | Key hires |
|---|---|---|
| 0–1 | 6–8 | Curriculum lead (a working baccalaureate teacher), 1 extra mobile developer, 1 computer-vision/ML engineer for OMR, an ambassador and community manager |
| 2 | 10–12 | Centre partnerships and ops lead, payments reconciliation and ops, QA for low-end Android, an assistant-network manager, a legal adviser (payments, copyright) |
| 3 | 14–18 | Real-time and online engineer, diaspora growth (Arabic/German/Turkish), a school accounts lead, a grants and donor-relations lead |

### Changes required to strategy.md and the PRD
- **strategy.md, the goal.**
  - Rewrite "أسهل وأغنى تجربة بسوق الدروس الخصوصية بسوريا" as "the teacher's whole professional life: private, school, centre and online, for people who are not used to technology".
  - Keep "حصّة مش تطبيق تكسي".
- **strategy.md, the habits.**
  - Keep habits 1–3.
  - Add **habit 4: "the marking hour"** (exam to result to guardian report).
  - Add **habit 5: "the passport grows"** (every lesson and course raises verified reputation).
- **strategy.md, the filter.**
  - Add a fourth question: "does it serve the teacher in another of their roles (school, centre, online), without crossing the school/private guardrail?"
  - Add a fifth gate: "does it have a payer?" This is the Edmodo and Teachmint lesson.
- **strategy.md, metrics.** Add:
  - share of teachers with 2 or more workspaces
  - exams scanned
  - centre-linked teachers
  - non-subscription revenue share
- **PRD §1 summary and §3 roles.** Add the school teacher, centre admin and reception, assistant, institution, and diaspora family.
- **PRD §2 out of scope.** Delete it and replace it with a **roadmap table**:
  - centres → Phase 2
  - AI question bank → Phase 1, teacher-owned
  - diaspora → Phase 3
  - in-app payments in Syria → never held by Hessa; codes plus a licensed partner
- **PRD H-P3 tiers.** Replace with Free / Pro / Pro+ / Centre / School. Restate the no-commission principle as "0% on lessons; transparent fees on digital goods, services and cross-border collection".
- **PRD §9 data model.** Add:
  - Workspace
  - ClassGroup (school)
  - Assessment, ItemResponse (append-only)
  - CurriculumNode (versioned)
  - Product, AccessCode
  - Institution, PayoutRule
  - Passport aggregate
  - Assistant role
- **PRD §16.8 minor protection.** Add the school/private guardrail, assistant-role rules, OMR on the device, image cropping before any AI call, no recording of minors by default, and guardian-before-first-online-lesson.
- **ai-plan.md.** Add image-based assessment rules, quotas by tier, and the 30-prompt Syrian curriculum benchmark.

---

## 9. Risks and mitigations

1. **Over-expansion (Byju's, Careem).**
   - Byju's: 17 acquisitions that were never integrated, debt, and sales pressure on parents [70].
   - Careem: about $20M a month of operating loss in an "everything app" [71].
   - *Mitigation:*
     - Build modules on one data layer. No acquisitions.
     - Each phase has an **exit test**; no next phase without it.
     - Never sell credit to parents. No sales-pressure scripts.
2. **Loss of focus.** Twelve modules could become twelve half-products.
   - *Mitigation:*
     - Ship at most two new modules per phase.
     - The Phase-1 wedge (M3 + M4) must hit its numbers before Phase 2 starts.
     - Kill rule: any module with under 10% adoption among its target segment after two seasons is frozen.
3. **Minor safety at a larger surface area** (assistants, student app, online, school data).
   - *Mitigation:*
     - Each module ships with its safety section and its tests (per CLAUDE.md).
     - Assistants are vetted and logged, and never see contacts.
     - Default: no recording.
     - Hessa owns compliance and never pushes it onto teachers through terms (the Edmodo FTC lesson [64]).
     - Reports involving minors get top priority and the account is suspended immediately.
4. **Conflict of interest and regulation of tutoring.**
   - Egypt tried to license centres, then moved tutoring into schools by decree. Criminalising tutoring is reportedly being discussed (unverified) [26][27][28].
   - *Mitigation:*
     - The hard school/private guardrail.
     - Clean records.
     - School mode useful on its own, so Hessa survives any regulatory direction.
5. **Arabic AI quality** (maths notation, handwriting, curriculum drift).
   - *Mitigation:*
     - Curriculum-grounded generation only.
     - Re-compute numeric answers.
     - Human confirmation always.
     - Benchmark before launch (the Kannada lesson [127]).
     - Defer handwriting until it is measured.
     - Never generate behaviour or psychological judgements [112].
6. **AI provider access and cost.**
   - *Mitigation:* Multi-provider `AiRouter`, an open-weights fallback, quotas by tier, cost tracking per action [125][100].
7. **Payments and licensing.**
   - Sham Cash liquidity freezes [83]. Decision 1124 licensing [108]. Uncertain PSP willingness to serve Syria.
   - *Mitigation:*
     - Hessa is merchant of record only for its own passes.
     - Teacher-to-family money stays teacher-owned or goes through a licensed partner.
     - Multiple rails (cash, codes, Sham Cash, partner cards).
     - No wallet and no float.
8. **Copyright and curriculum politics.**
   - Past papers' legal status is unverified. The curriculum is contested [stream R1-7].
   - *Mitigation:*
     - Teacher-authored content by default.
     - A legal opinion before past papers are shared publicly.
     - Version the graph by edition.
     - Stay editorially neutral; no content of our own.
9. **Competition.**
   - Abwaab/Eduact entering the Levant [9]. The Classera–ministry platform [94].
   - *Mitigation:*
     - Speed plus density in Syria.
     - The Syrian curriculum graph.
     - Teacher portability, which competitors' lock-in models lack.
     - Integrate with the state platform; don't fight it.
     - INFERENCE: a dense Syrian teacher network is also an exit asset (Eduact).
10. **Creator-income disappointment** (Kajabi: a 67-day median to first sale [110]; TpT's low average [62]).
    - *Mitigation:*
      - Market time saved and reliable collection first. Income is a bonus.
      - Publish honest earnings ranges.
11. **Political exposure in the community** (union disputes, strikes [91]).
    - *Mitigation:* Circles are for practice and information. Moderation policy is published. Hessa provides no organising tools.
12. **Infrastructure** (5–6 hours of power a day in Damascus [99], about 1–4 Mbps [97], exam shutdowns [98]).
    - *Mitigation:* Offline-first everything, print-first outputs, audio-only online, queued sends.

---

## 10. Decisions for the founder

1. **Adopt the ecosystem vision** and rewrite strategy.md's goal (§8)? Recommended: yes.
2. **Wedge:** start Phase 1 with "the marking hour" (M3 + M4 + M2 MVP) rather than the storefront or Online? Recommended: yes.
3. **School teachers free forever** for school-workspace use, with the hard conflict-of-interest guardrail? Recommended: yes.
4. **Restate "no commission"** as "0% on lessons; transparent fees on digital goods (10%), the teacher marketplace (20%), assistant services (25–30%) and cross-border collection (5–7%, paid by the family)"? This needs your explicit approval.
5. **Human services:** approve a 20-assistant pilot (vetted graduates) for exam-season marking in Damascus, run as a marketplace inside the teacher's account rather than as payroll?
6. **Payments posture:** Hessa remains merchant of record only for its own passes, and works with a licensed partner for everything else? Commission a legal opinion on Decision 1124 and on teacher-product codes before Phase 2.
7. **Centres in Phase 2** (moved up from "out of scope"), priced flat plus activity with unlimited teachers, validated through 10 interviews first?
8. **Hessa Online in Phase 3,** conditional on a signed PSP partner and 30 paying diaspora families from a pre-launch waitlist?
9. **Funding:** the 2027 ecosystem plan needs runway past subscription revenue. Pursue (a) a donor or NGO PD contract, (b) a pre-seed from a regional fund backing Syrian startups (EBLA Ventures is active [stream R1-7]), or (c) both?
10. **Hiring now:** a curriculum lead and a computer-vision engineer in Q1 2027?
11. **Data-ownership pledge:** publish the teacher portability rule, 90-day notice and full export as a public commitment?
12. **Verification task:** a second research pass with sahahly.com, dostor.org, wuzzuf.net and almentor.net allowed in the network settings, to confirm Sahahly's model and deal and Almentor's revenue share, plus 5 founder calls with Egyptian centre owners. Approve?

---

## Sources

1. Sahahly website (search snippets; direct fetch blocked): https://sahahly.com/
2. Wuzzuf, Sahahly company profile: https://wuzzuf.net/jobs/careers/Sahahly-Egypt-101957
3. RocketReach, Sahahly: https://rocketreach.co/sahahly-profile_b73a4b02c7f37b1c
4. Fan-run Shark Tank Egypt tracker (deals unverified): https://sharktank.ahmed-ibrahim.com/en/sahahly/ ; https://sharktank.ahmed-ibrahim.com/en/season/5/episode/3/
5. Al-Dostor, CBC episode preview: https://www.dostor.org/5748216
6. Google Play, "صححلي - Sahaahly": https://play.google.com/store/apps/details?id=com.easytech.sahaahly
7. LinkedIn profiles of former Sahahly staff: https://www.linkedin.com/in/malak-waleed-906754213/ ; https://www.linkedin.com/in/judy-mohamed-182348247/
8. Sakhr "Sahehly" (unrelated): https://sahehly.com/en
9. Wamda, Abwaab acquires Eduact: https://www.wamda.com/en/2026/09/jordans-abwaab-acquires-egyptian-edtech-eduact
10. TechTimes, Abwaab reaches students through teachers: https://www.techtimes.com/articles/326352/20260902/abwaab-buys-eduact-jordans-edtech-reaches-egypts-students-through-their-teachers.htm
11. Launch Base Africa, Eduact: https://launchbaseafrica.com/2026/09/01/edtech-platform-abwaab-acquires-egypts-eduact-in-bid-to-consolidate-fragmented-market/
12. TechInAfrica, Eduact: https://www.techinafrica.com/abwaab-acquires-egypts-eduact-as-edtech-firm-expands-beyond-online-learning/
13. Wamda, Baims acquires Orcas: https://www.wamda.com/en/2024/01/kuwaiti-edtech-baim-acquires-egypts-orcas
14. Nagwa Classes: https://www.nagwa.com/en/eg/classes/welcome
15. El-Aref platforms: https://el3aref.com/
16. Remotely LMS: https://remotely-lms.com/
17. QAAF video DRM: https://www.kuaaf.com/
18. Tafra open LMS: https://github.com/Tafrah/tafra-open-lms
19. Centerix: https://centerix.online/
20. EC Teacher (neaxapp): https://neaxapp.com/
21. Mova EMS: https://mova-systems.com/ar/products/mova-ems/
22. Results Manager: https://resultsmanager.online/
23. EduFuture: https://edufuture.net/
24. تصحيحي: https://t.tahdiri.com/
25. HLT OMR: https://play.google.com/store/apps/details?id=com.haleet.omr&hl=ar
26. The National, Egypt moves to license tutoring (LE47bn): https://www.thenationalnews.com/mena/egypt/2022/10/20/egypt-moves-to-license-23bn-private-tutoring-industry
27. The National, Egypt backtracks: https://www.thenationalnews.com/mena/egypt/2022/11/03/egypt-backtracks-on-licensing-private-tutorial-centres
28. El Watan, Decree 149 in-school groups: https://www.elwatannews.com/news/details/6445716
29. Egyptian Streets, why tutoring rules (2026): https://egyptianstreets.com/2026/04/09/why-private-tutoring-rules-egypts-education/
30. Shark Tank Egypt Season 5 overview (fan-run): https://sharktank.ahmed-ibrahim.com/en/season/5/
31. Tutoruu Golden Ticket: https://uofcanada.edu.eg/2023/02/07/tutoruu-wins-the-golden-ticket-at-shark-tank-egypt/
32. Classera $40M; Expert Solutions: https://www.thenationalnews.com/business/start-ups/2022/10/29/edtech-classera-raises-40m-in-funding-round-led-by-pif-backed-sanabil ; https://www.wamda.com/en/2024/03/classera-acquires-expert-solutions-expand-educational-offerings
33. Saudi MoE question bank: https://moe.gov.sa/ar/knowledgecenter/eservices/Pages/Questionsbank.aspx
34. Saudi MoE, Madrasati 2025: https://www.moe.gov.sa/en/mediacenter/MOEnews/Pages/news1_07072025.aspx
35. Wamda, Noon $41M Series B: https://www.wamda.com/en/2023/11/edtech-noon-closes-41-million-series-b
36. Wamda, Noon acquires Almakhfi: https://wamda.com/2026/07/noon-academy-acquires-almakhfi-strengthen-saudi-edtech-offering
37. Entrepreneur ME, Aldhalaan interview: https://mena.entrepreneur.com/growth-strategies/pacing-growth-mohammed-aldhalaan-on-the-lessons-learnt/358249
38. TechCrunch, Abwaab Series A: https://techcrunch.com/2021/11/15/abwaab-raises-20m-series-a-led-by-beco-capital-to-expand-across-mena-and-pakistan
39. Almentor instructor page (snippet): https://almentor.net/en/become-mentor
40. QRTA annual report 2025; Canada project: https://cms.qrta.edu.jo/sites/default/files/2026-02/QRTA%20Annual%20Report%202025%20-%20English_1.pdf ; https://w05.international.gc.ca/projectbrowser-banqueprojets/project-projet/details/p012441001
41. Edraak impact report: https://blog.edraak.org/wp-content/uploads/2026/01/Impact_Report_Edraak_U1.pdf
42. Nafham and the Tyro acquisition: https://egyptianstreets.com/2016/05/08/the-middle-easts-largest-educational-platform-is-an-egyptian-startup/ ; https://www.edtechreview.in/news/egyptian-online-tutoring-tyro-acquires-video-edtech-nafham/
43. Corrsy (Iraqi white-label apps): https://apps.apple.com/ro/app/corrsy/id1587328977
44. Jo Academy: https://joacademy.com/en/about-us
45. MEB ÖBA: https://www.meb.gov.tr/yariyil-tatilinde-142-bin-ogretmen-obadan-egitim-aldi/haber/25232/tr
46. Taleemabad: https://propakistani.pk/2023/09/25/edtech-platform-taleemabad-raises-2-3-million-in-seed-funding/
47. TechCrunch, ClassDojo first profits: https://techcrunch.com/2021/01/26/classdojos-second-act-comes-with-first-profits/
48. Contrary Research, ClassDojo; Inc.: https://research.contrary.com/reports/classdojo ; https://www.inc.com/laura-montini/2015-30-under-30-classdojo.html
49. Plickers: https://www.techlearning.com/how-to/plickers-how-to-use-it-to-teach
50. ZipGrade pricing: https://www.zipgrade.com/pricing
51. Wayground rebrand: https://thejournal.com/Articles/2025/06/24/Quizizz-Rebrands-as-Wayground-Announces-New-AI-Features.aspx
52. Seesaw free plan changes: https://seesaw.com/pricing-packages/free-changes/
53. Entrackr, Teachmint FY26: https://entrackr.com/fintrackr/teachmint-revenue-jumps-28x-to-rs-205-cr-in-fy26-12612591
54. Teachmint deep dive: https://www.indianstartuptimes.com/startup-deep-dive/teachmint-deep-dive/
55. Inc42, Classplus enabler to aggregator: https://inc42.com/features/from-enabler-to-aggregator-classplus-flips-its-edtech-playbook/
56. Entrackr, Classplus FY24: https://entrackr.com/2024/10/classplus-revenue-spikes-2x-to-rs-260-cr-in-fy24-cuts-losses-by-57
57. Teachworks pricing: https://teachworks.com/pricing
58. TutorCruncher pricing: https://tutorcruncher.com/pricing/us
59. OpenEduCat, Syria: https://openeducat.org/solutions/school-management-system-in-syria/
60. WENR, Education in Syria: https://wenr.wes.org/education-system-profiles/education-in-syria/
61. Tes about and staff management; Onex: https://www.tes.com/about-us ; https://www.tes.com/for-schools/staff-management/education-recruitment ; https://theglobeandmail.com/business/article-onex-acquires-uk-based-education-technology-provider-tes-global/
62. EdSurge on TpT sellers; Wikipedia: https://edsurge.com/news/2022-11-28-why-did-we-stop-hearing-about-the-teachers-making-millions-on-teachers-pay-teachers ; https://en.wikipedia.org/wiki/Teachers_Pay_Teachers
63. TpT 2026 seller terms (secondary): https://edubracket.com/articles/best-platforms-to-sell-teaching-resources-2026
64. EdSurge, Edmodo shutdown; FTC case: https://edsurge.com/news/2022-08-16-popular-k-12-tool-edmodo-shuts-down ; https://en.wikipedia.org/wiki/Edmodo
65. Swing Education Series C: https://www.businesswire.com/news/home/20230601005055/en/Swing-Education-Raises-38-Million-in-Series-C-Funding
66. RAND micro-credentials trial: https://www.rand.org/pubs/research_reports/RRA2486-2.html
67. Shopify Q4 2025 results: https://www.shopify.com/news/shopify-q4-2025-financial-results
68. Toast FY2025 results: https://www.businesswire.com/news/home/20260212058106/en/Toast-Announces-Fourth-Quarter-and-Full-Year-2025-Financial-Results
69. Block Q3 2025 letter: https://s29.q4cdn.com/628966176/files/doc_financials/2025/q3/Block_3Q25_Shareholder-Letter.pdf
70. Business Today, Byju's collapse: https://www.businesstoday.in/technology/news/story/from-22-billion-peak-to-debt-traps-and-lawsuits-how-byjus-empire-collapsed-533611-2026-05-28
71. AGBI, Careem H1 2026: https://agbi.com/tech/2026/08/careem-super-app-revenue-rises-but-losses-deepen
72. Preply commission model: https://intercom.help/preply/en/articles/4171383-preply-commission-model
73. NaTakallam FAQ: https://natakallam.com/faq
74. Studio Arabiya: https://studioarabiya.com/
75. Al Kunuz: https://al-kunuz.com/en/children-courses
76. Tarteel (App Store): https://apps.apple.com/au/app/tarteel/id1391009396
77. EdTech Hub, WhatsApp-assisted learning for refugees (Jusoor): https://docs.edtechhub.org/lib/89DPN3SP/download/MBZEKIIU/Mich%C3%A8le%20et%20al.%20-%202021%20-%20WhatsApp-Assisted%20Learning%20for%20Refugees.%20End%20of%20Sa.pdf
78. Bundestag, Syrian nationals in Germany: https://www.bundestag.de/presse/hib/kurzmeldungen-1210956
79. UNHCR Türkiye 2025 results: https://www.unhcr.org/sites/default/files/2026-06/unhcr-annual-results-report-2025-turkiye.pdf
80. Fenix/QFI Sweden survey: https://flare.shape404.agency/qfi-org/documents/9a3b3b212ab17ee4fd328a8636c811fa/Survey_Report_Fenix_QFI_Final.pdf
81. Zawya, Visa and Mastercard launch in Syria: https://www.zawya.com/en/business/middle-east/visa-mastercard-launch-international-card-payments-in-syria-469685
82. Tech.eu, nsave for Syrians: https://tech.eu/2026/05/15/startup-nsave-is-bringing-international-banking-access-to-syrians-shut-out-of-the-financial-system/
83. Al-Modon, Sham Cash liquidity (August 2026): https://www.almodon.com/economy/2026/08/20/
84. Enab Baladi, complementary exam suspended; UNHCR, returnee admission: https://www.enabbaladi.net/819127/ ; https://help.unhcr.org/syria/ar/2026/05/12/new-ministry-of-education-decision-on-school-admission-for-students-returning-from-turkiye/
85. Enab Baladi, private lessons in Damascus (June 2025): https://english.enabbaladi.net/archives/2025/06/private-lessons-surpass-financial-means-of-parents-in-damascus-and-its-suburbs/
86. Enab Baladi, teacher pay in Darayya (February 2026): https://english.enabbaladi.net/archives/2026/02/low-teacher-pay-puts-pressure-on-education-quality-in-darayya/
87. Enab Baladi, Damascus schools: costs and favoritism (March 2025): https://english.enabbaladi.net/archives/2025/03/damascus-schools-high-costs-and-favoritism/
88. Al Jazeera, Decree 102; Enab Baladi, Decree 68 instructions: https://www.aljazeera.net/ebusiness/2025/6/22/%D8%B3%D9%88%D8%B1%D9%8A%D8%A7-%D8%B1%D9%88%D8%A7%D8%AA%D8%A8-%D8%A7%D9%84%D9%85%D9%88%D8%B8%D9%81%D9%8A%D9%86 ; https://www.enabbaladi.net/809263/
89. SANA, teacher training figures: https://sana.sy/education/2454522/
90. UNICEF Syria education snapshot (June 2026): https://www.unicef.org/syria/media/23961/file/Syria-response-snapshot-education-June-2026.pdf
91. Enab Baladi, syndicate backs striking teachers: https://www.enabbaladi.net/794510/
92. Enab Baladi, Hasakah baccalaureate course fees: https://www.enabbaladi.net/643574/
93. Enab Baladi, evening sessions in private institutions: https://www.enabbaladi.net/773129/
94. Syrian Future Movement, national digital platform with Classera (2025); Syria TV, pilot platforms (2026): https://sfuturem.org/en/2025/11/launch-of-the-first-digital-educational-platform-in-syria/ ; https://www.syria.tv/ (pilot digital platforms article, April 2026)
95. SANA, 2026 secondary exam registrations: https://sana.sy/en/education/2334053/
96. Enab Baladi, 2025 certificate exams: https://english.enabbaladi.net/archives/2025/06/exams-for-basic-and-secondary-certificates-begin-in-syria/
97. DataReportal, Digital 2026 Syria; speedof.me: https://datareportal.com/reports/digital-2026-syria ; https://speedof.me/internet-speed/syria
98. Access Now, exam shutdowns 2025: https://www.accessnow.org/campaign/no-exam-shutdown-2025/
99. Al Jazeera, Syria's electricity (July 2026): https://www.aljazeera.com/features/2026/7/13/its-expensive-syrias-electricity-has-improved-but-challenges-remain
100. Enab Baladi, Gemini reachable in Syria: https://www.enabbaladi.net/824230/
101. Bergman & Chan, parent texts: https://www.povertyactionlab.org/node/2353
102. Kraft & Rogers, teacher–parent communication: https://www.hks.harvard.edu/publications/underutilized-potential-teacher-parent-communication-evidence-field-experiment
103. EEF, ChatGPT lesson-planning trial: https://educationendowmentfoundation.org.uk/news/teachers-using-chatgpt-alongside-a-guide-to-support-them-to-use-it-effectively-can-cut-lesson-planning-time-by-over-30-per-cent
104. EEF, Aila trial: https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/aila-teacher-choices-trial
105. Tutor CoPilot RCT: https://arxiv.org/pdf/2410.03017v2
106. Bastani et al., PNAS 2025: https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html
107. Canva Pro with Fawry (prepaid only): https://www.canva.com/help/canva-pro-with-fawry/
108. Enab Baladi, CBS Decision 1124: https://english.enabbaladi.net/archives/2026/08/syria-central-bank-approves-electronic-payment-system/
109. Gu & Zhu (2021), trust and disintermediation: https://pubsonline.informs.org/doi/10.1287/mnsc.2020.3583
110. Kajabi, why courses don't sell; Podia: https://www.kajabi.com/blog/why-most-online-courses-never-sell ; https://podia.com/articles/how-to-create-a-course
111. OkCredit, record, remind and pay: https://medium.com/okcredit/record-remind-and-payments-a-full-stack-model-that-ticks-all-the-right-boxes-for-merchants-7a465b01f418
112. Common Sense Media, AI teacher assistants: https://www.commonsensemedia.org/press-releases/ai-teacher-assistants-need-better-safety-measures-common-sense-media-report-finds
113. TechCrunch, Mindbody acquires ClassPass: https://techcrunch.com/2021/10/13/mindbody-acquires-classpass-in-all-stock-deal-and-secures-500-million-investment
114. TechCabal, Kippa: https://techcabal.com/2023/10/19/why-kippa-left-agency-banking/
115. TechCrunch, Unacademy valuation: https://techcrunch.com/2025/12/10/unacademys-founder-says-startup-is-now-worth-less-than-500m-confirms-ma-talks
116. Fortune, Chegg layoffs: https://fortune.com/2025/10/28/chegg-layoffs-ceo-dan-rosensweig-poster-child-ai-slashing-staff-shares/
117. UNHCR, returns to Syria (April–May 2026): https://www.unhcr.org/sites/default/files/docs/default/2026-07/unhcr-returns-to-syria-regional-update-April-May-2026_0.pdf
118. World Bank P515981, Syria Integrated Education Recovery: https://ewsdata.rightsindevelopment.org/projects/p515981-syria-integrated-education-recovery-project/
119. Teacher Wellbeing Index 2025: https://www.educationsupport.org.uk/media/2xbofsdo/twix-2025_bw.pdf
120. Bayt employer pricing: https://www.bayt.com/en/employers/pricing/
121. Retrieval practice meta-analysis: https://link.springer.com/10.1007/s10648-020-09572-8
122. Wamda, Seesaw acquires Little Thinking Minds: https://www.wamda.com/index.php/en/2025/04/seesaw-acquires-little-thinking-minds-expand-learning-solutions-globally
123. Stripe, Brightwheel case study: https://stripe.com/au/customers/brightwheel
124. Fresha, new-client fee: https://www.fresha.com/help-center/knowledge-base/billing-and-fees/101357-about-the-marketplace-new-client-fee
125. Hessa internal AI plan: /home/user/Hessa/docs/ai-plan.md
126. Hessa compass and PRD: /home/user/Hessa/docs/strategy.md ; /home/user/Hessa/docs/prd.md
127. Shiksha Copilot (Kannada lesson-plan quality): https://arxiv.org/html/2507.00456v3
128. Gallup and Walton, teachers' AI time savings: https://news.gallup.com/poll/691967/three-teachers-weekly-saving-six-weeks-year.aspx
129. Enab Baladi, public-sector salary disparity (January 2026): https://english.enabbaladi.net/archives/2026/01/syrias-public-sector-salaries-disparity-undermines-trust/

*Verification gaps carried forward:*
- Sahahly's Shark Tank deal and its traction (self-reported or fan-tracked only).
- Almentor's 50% revenue share (search snippet only).
- Syrian institute–teacher split norms and institute counts (no data).
- Syria's eligibility for PSPs and the WhatsApp Business API.
- Ministry past-paper copyright.
- Syrian developer salary costs for the projection.
- All prices and willingness to pay in §6, which are hypotheses for the founder interviews in Phase 0.