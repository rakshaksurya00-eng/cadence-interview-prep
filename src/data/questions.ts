import type { QuestionItem } from "@/types/coaching";

export const QUESTION_BANK: QuestionItem[] = [
  // =========================================================================
  // RECRUITER SCREEN
  // =========================================================================
  {
    id: "rs-career-narrative",
    title: "Concise Career Narrative & Role Fit",
    prompt:
      "Walk me through your background and what specifically drew you to this role right now.",
    category: "recruiter-screen",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["junior", "mid", "senior", "staff", "manager"],
    difficulty: "Foundational",
    topic: "Career Narrative",
    estimatedMinutes: 4,
    recommendedSeconds: 120,
    whyAsked:
      "Recruiters and hiring managers assess whether your trajectory makes sense for the scope of the opening and whether you can communicate concisely without reciting your entire resume.",
    instructions: [
      "Aim for 90 to 120 seconds—cover where you are now, 1–2 relevant highlights, and why this team/role next.",
      "Avoid reading your resume chronologically from university onward unless you are early career.",
      "Connect one concrete past achievement to the core problems of the target role.",
    ],
    suggestedStructure: {
      framework: "Present → Past → Future",
      steps: [
        {
          label: "Present (25s)",
          guidance: "State your current role, scope, and primary area of impact.",
        },
        {
          label: "Past Highlights (45s)",
          guidance: "Share 1–2 measurable wins directly relevant to this role.",
        },
        {
          label: "Future Fit (30s)",
          guidance: "Explain why this domain, company stage, and role are your intentional next step.",
        },
      ],
    },
    rubric: [
      {
        id: "scope",
        criterion: "Clear Current Scope",
        description: "Defines current role, team context, or domain ownership.",
        keywords: ["currently", "lead", "build", "own", "manage", "focus", "team", "platform"],
        weight: 25,
      },
      {
        id: "impact",
        criterion: "Measurable Highlight",
        description: "Includes at least one concrete outcome, metric, or shipped milestone.",
        keywords: ["%", "reduced", "increased", "launched", "shipped", "improved", "users", "revenue"],
        weight: 35,
      },
      {
        id: "motivation",
        criterion: "Intentional Role Motivation",
        description: "Connects past skills to why this specific role/problem space is next.",
        keywords: ["next", "looking", "role", "opportunity", "because", "domain", "scale", "problem"],
        weight: 40,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Currently I'm a senior engineer on our checkout reliability team, owning latency and payment gateway integrations across 4M monthly transactions. Previously I led a migration from synchronous webhooks to an event-driven queue that cut checkout timeouts by 38%. I'm exploring this role because your team is scaling real-time ledger infrastructure, and I want to bring that reliability focus to a core financial product.'",
    followUps: [
      "What kind of team environment or scope helps you do your best work?",
      "Which part of the job description felt most aligned—and which felt newest?",
    ],
  },
  {
    id: "rs-recent-impact",
    title: "Proudest Recent Project in Two Minutes",
    prompt:
      "Tell me about a project from the last year that best represents the level you operate at today.",
    category: "recruiter-screen",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["mid", "senior", "staff", "manager"],
    difficulty: "Foundational",
    topic: "Scope & Impact",
    estimatedMinutes: 5,
    recommendedSeconds: 150,
    whyAsked:
      "Hiring managers use this early in the funnel to calibrate your seniority—specifically how much ambiguity you owned and how you define meaningful impact.",
    instructions: [
      "Pick a project from the past 12–18 months with clear personal ownership.",
      "State the business or user problem before describing implementation details.",
      "Include one trade-off or constraint you navigated.",
    ],
    suggestedStructure: {
      framework: "Problem → Ownership → Trade-off → Result",
      steps: [
        {
          label: "Problem & Stakes",
          guidance: "Explain why this project mattered and who was affected.",
        },
        {
          label: "Your Ownership",
          guidance: "Clarify what you personally drove versus the broader team.",
        },
        {
          label: "Key Trade-off",
          guidance: "Mention one constraint (time, tech debt, data quality, alignment) and how you resolved it.",
        },
        {
          label: "Result",
          guidance: "Close with measurable before/after impact.",
        },
      ],
    },
    rubric: [
      {
        id: "problem-framing",
        criterion: "Business/User Problem Framing",
        description: "Establishes why the project mattered before jumping into solutioning.",
        keywords: ["problem", "bottleneck", "cost", "drop", "users", "customers", "latency", "goal"],
        weight: 25,
      },
      {
        id: "ownership",
        criterion: "Individual Ownership",
        description: "Distinguishes personal contribution using first-person action verbs.",
        keywords: ["i designed", "i led", "i proposed", "i built", "i aligned", "owned", "drove"],
        weight: 35,
      },
      {
        id: "tradeoff-outcome",
        criterion: "Trade-off & Outcome",
        description: "Highlights a constraint navigated and measurable outcome.",
        keywords: ["trade-off", "instead", "constraint", "%", "weeks", "saved", "improved", "result"],
        weight: 40,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Last quarter our onboarding drop-off hit 42% on mobile. I owned the diagnosis and partnered with analytics to isolate a 3-step verification bottleneck. Rather than rebuilding auth from scratch, I shipped progressive verification so users could explore first—lifting Day-1 activation by 14% in three weeks.'",
    followUps: [
      "If you had another month on that project, what would you have changed?",
      "Who pushed back on your approach, and how did you handle it?",
    ],
  },
  {
    id: "rs-switching-motivation",
    title: "Transitioning Roles or Domains",
    prompt:
      "What prompted you to explore a move right now, and what are your non-negotiables for your next team?",
    category: "recruiter-screen",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["junior", "mid", "senior", "staff", "manager"],
    difficulty: "Foundational",
    topic: "Motivation & Alignment",
    estimatedMinutes: 4,
    recommendedSeconds: 120,
    whyAsked:
      "Recruiters check for push vs. pull motivation, constructive framing of past employers, and alignment with the team's actual working style.",
    instructions: [
      "Keep framing forward-looking and constructive; avoid venting about previous managers or companies.",
      "Name 2 concrete criteria you're optimizing for (e.g., product feedback loop, ownership scope, mentorship).",
    ],
    suggestedStructure: {
      framework: "Appreciation → Growth Ceiling → Intentional Criteria",
      steps: [
        {
          label: "Current Foundation",
          guidance: "Briefly note what you valued learning in your current role.",
        },
        {
          label: "Pull Toward Next Step",
          guidance: "Explain the new scope, domain, or scale you're seeking.",
        },
        {
          label: "Two Clear Criteria",
          guidance: "State 2 practical traits you look for in a team.",
        },
      ],
    },
    rubric: [
      {
        id: "constructive",
        criterion: "Constructive Framing",
        description: "Frames the move around growth and pull factors rather than grievances.",
        keywords: ["learned", "grateful", "ready", "grow", "next", "impact", "scale"],
        weight: 35,
      },
      {
        id: "criteria",
        criterion: "Specific Team Criteria",
        description: "Articulates concrete criteria that match real team dynamics.",
        keywords: ["ownership", "feedback", "craft", "collaboration", "users", "mission", "autonomy"],
        weight: 35,
      },
      {
        id: "role-bridge",
        criterion: "Bridge to Target Role",
        description: "Ties those criteria back to why this role is compelling.",
        keywords: ["role", "team", "company", "product", "aligned", "excited"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'I've had a strong four-year run scaling internal tooling, and I'm ready to work closer to end-user product decisions. My two priorities for my next team are direct customer feedback loops and high engineering-product partnership—both of which stood out in how your team structures pods.'",
    followUps: [
      "What kind of manager feedback style works best for you?",
    ],
  },

  // =========================================================================
  // BEHAVIORAL
  // =========================================================================
  {
    id: "beh-disagreement-data",
    title: "Resolving Technical or Product Disagreement",
    prompt:
      "Tell me about a time you strongly disagreed with a peer or stakeholder on a key decision. How did you resolve it?",
    category: "behavioral",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["mid", "senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Conflict & Alignment",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "Interviewers evaluate emotional maturity, ability to disagree constructively without ego, use of evidence, and commitment once a decision is made.",
    instructions: [
      "Choose a substantive disagreement about architecture, roadmap, or methodology—not a trivial preference.",
      "Show how you genuinely understood the other person's perspective before proposing a path forward.",
      "Include the outcome and what you learned about influence.",
    ],
    suggestedStructure: {
      framework: "STAR + Reflection",
      steps: [
        {
          label: "Situation",
          guidance: "Set the context, stakes, and the two competing viewpoints.",
        },
        {
          label: "Task",
          guidance: "Clarify your responsibility and the deadline/constraint.",
        },
        {
          label: "Action",
          guidance: "Detail how you listened, gathered evidence or prototypes, and aligned on criteria.",
        },
        {
          label: "Result & Reflection",
          guidance: "Share the measurable outcome and one takeaway you still use.",
        },
      ],
    },
    rubric: [
      {
        id: "empathy",
        criterion: "Perspective Taking",
        description: "Articulates the other party's valid concerns or constraints.",
        keywords: ["concern", "perspective", "constraint", "deadline", "understand", "listened"],
        weight: 25,
      },
      {
        id: "evidence",
        criterion: "Evidence-Based Resolution",
        description: "Used data, prototype, user research, or shared criteria rather than authority.",
        keywords: ["data", "prototype", "benchmark", "test", "criteria", "trade-off", "experiment"],
        weight: 35,
      },
      {
        id: "outcome",
        criterion: "Resolution & Reflection",
        description: "States what was decided, measurable result, and personal learning.",
        keywords: ["agreed", "shipped", "outcome", "%", "reduced", "learned", "relationship"],
        weight: 40,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'During a Q3 billing rewrite, our PM wanted immediate multi-currency support while I saw high risk in mixing currency conversion with ledger migration. I mapped the edge cases in a 1-page RFC, listened to the enterprise deal deadline driving the ask, and proposed a two-phase rollout: ship the clean USD ledger in Week 3 and layer FX rates via an isolated adapter in Week 5. Both launched on time with zero reconciliation defects.'",
    followUps: [
      "What would you have done if they still disagreed after seeing your evidence?",
      "How did your working relationship look afterward?",
    ],
  },
  {
    id: "beh-failure-ownership",
    title: "High-Stakes Mistake & Recovery",
    prompt:
      "Describe a time a decision or project you owned went wrong. How did you handle the fallout and prevent a repeat?",
    category: "behavioral",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["junior", "mid", "senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Ownership & Accountability",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "This separates candidates who deflect blame from those who take clear ownership, communicate early under pressure, and build systemic safeguards.",
    instructions: [
      "Pick a real mistake with real consequences—not a disguised humblebrag.",
      "Own your part directly without blaming teammates.",
      "Spend at least half your answer on recovery, communication, and lasting systemic fixes.",
    ],
    suggestedStructure: {
      framework: "Mistake → Immediate Triage → Systemic Fix → Lesson",
      steps: [
        {
          label: "Context & Mistake",
          guidance: "State plainly what happened and what assumption you missed.",
        },
        {
          label: "Triage & Communication",
          guidance: "Explain how you surfaced the issue and protected users/stakeholders.",
        },
        {
          label: "Systemic Prevention",
          guidance: "Describe the process, test, guardrail, or checklist you added afterward.",
        },
        {
          label: "Reflection",
          guidance: "Share how it changed how you work today.",
        },
      ],
    },
    rubric: [
      {
        id: "accountability",
        criterion: "Direct Ownership",
        description: "Clearly owns the miss without shifting blame.",
        keywords: ["i missed", "my mistake", "i assumed", "responsible", "ownership", "failed"],
        weight: 30,
      },
      {
        id: "triage",
        criterion: "Rapid Mitigation & Transparency",
        description: "Shows prompt escalation, stakeholder communication, and recovery.",
        keywords: ["rolled back", "notified", "mitigated", "customers", "immediately", "postmortem"],
        weight: 30,
      },
      {
        id: "prevention",
        criterion: "Systemic Safeguard",
        description: "Implemented a durable process or automated check to prevent recurrence.",
        keywords: ["automated", "check", "alert", "checklist", "process", "guardrail", "prevent"],
        weight: 40,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'I merged a schema migration that passed staging but locked a high-traffic table in production for 11 minutes because I didn't test against production row counts. I immediately halted the deploy, communicated ETA updates in our incident channel, and wrote a non-blocking backfill script. Afterward I added a CI query-plan check and shadow-table verification step—zero lock incidents in the 18 months since.'",
    followUps: [
      "What warning signs were visible beforehand that you noticed in hindsight?",
    ],
  },
  {
    id: "beh-ambiguity-delivery",
    title: "Delivering Through Ambiguity",
    prompt:
      "Tell me about a time you had to move a project forward when the requirements, data, or goals were unclear.",
    category: "behavioral",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["mid", "senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Execution & Ambiguity",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "Senior roles rarely receive fully specified tickets. Interviewers look for structured de-risking, crisp hypotheses, and iterative alignment.",
    instructions: [
      "Explain why the situation was ambiguous (shifting strategy, missing data, new market).",
      "Detail how you broke the unknown down into testable steps or fast feedback loops.",
    ],
    suggestedStructure: {
      framework: "STAR + De-risking Loop",
      steps: [
        {
          label: "Ambiguous Situation",
          guidance: "Define what was unknown and why waiting for clarity wasn't an option.",
        },
        {
          label: "Structuring Hypothesis",
          guidance: "Show how you interviewed stakeholders, audited data, or framed options.",
        },
        {
          label: "Incremental Execution",
          guidance: "Describe the milestone or pilot you shipped to validate early.",
        },
        {
          label: "Measured Outcome",
          guidance: "Share the final impact and how clarity improved.",
        },
      ],
    },
    rubric: [
      {
        id: "clarity",
        criterion: "Problem Structuring",
        description: "Demonstrates decomposing vague asks into concrete questions or hypotheses.",
        keywords: ["hypothesis", "interviewed", "defined", "options", "scope", "assumptions", "mapped"],
        weight: 35,
      },
      {
        id: "iteration",
        criterion: "Iterative De-risking",
        description: "Validated direction early via pilot, prototype, or phased rollout.",
        keywords: ["pilot", "prototype", "mvp", "phased", "feedback", "validated", "aligned"],
        weight: 35,
      },
      {
        id: "impact",
        criterion: "Concrete Outcome",
        description: "Delivered tangible results despite initial uncertainty.",
        keywords: ["%", "adopted", "launched", "decision", "saved", "improved", "result"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'We were asked to \"improve enterprise retention\" with no specific feature brief. I spent three days analyzing churned account tickets and interviewing five CSMs, identifying three recurring onboarding blockers. I proposed a 2-week guided import pilot for 15 accounts, which cut setup time from 6 days to 1 day and became our Q4 roadmap anchor.'",
    followUps: [
      "How did you decide what NOT to investigate?",
    ],
  },
  {
    id: "beh-tight-deadline-tradeoff",
    title: "Quality vs. Speed Under Deadline Pressure",
    prompt:
      "Share an example where you had to make tough scope or quality trade-offs to hit a critical deadline.",
    category: "behavioral",
    roles: [
      "software-engineer",
      "product-manager",
      "product-designer",
      "engineering-manager",
      "solutions-architect",
    ],
    seniorities: ["junior", "mid", "senior", "staff"],
    difficulty: "Foundational",
    topic: "Prioritization & Craft",
    estimatedMinutes: 5,
    recommendedSeconds: 165,
    whyAsked:
      "Shows pragmatic judgment: knowing what corners can be safely deferred versus what quality bars are non-negotiable.",
    instructions: [
      "Clearly explain what you kept non-negotiable (security, accessibility, accuracy) vs. what you deferred.",
      "Mention whether you paid down the deferred scope afterward.",
    ],
    suggestedStructure: {
      framework: "STAR + Guardrails",
      steps: [
        {
          label: "Deadline & Stakes",
          guidance: "Why the date mattered (launch event, compliance, customer commitment).",
        },
        {
          label: "Explicit Cuts",
          guidance: "What you cut or staged, and what quality bar stayed untouched.",
        },
        {
          label: "Alignment & Follow-through",
          guidance: "How stakeholders agreed and how deferred items were handled post-launch.",
        },
      ],
    },
    rubric: [
      {
        id: "guardrails",
        criterion: "Non-Negotiable Quality Bar",
        description: "Identifies what could not be compromised (e.g., data integrity, security, accessibility).",
        keywords: ["non-negotiable", "security", "integrity", "accessibility", "tests", "reliability"],
        weight: 35,
      },
      {
        id: "scope-cuts",
        criterion: "Intentional Scope Trade-off",
        description: "Explains specific features or polish deferred with stakeholder buy-in.",
        keywords: ["deferred", "cut", "phase 2", "mvp", "prioritized", "trade-off", "scope"],
        weight: 35,
      },
      {
        id: "follow-up",
        criterion: "Delivery & Cleanup",
        description: "Notes launch success and whether tech/design debt was resolved later.",
        keywords: ["launched", "deadline", "followed up", "cleaned", "debt", "%", "metric"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Ahead of an annual conference demo, we had 10 days to ship custom reporting. I aligned with PM to defer multi-format PDF export and custom themes while keeping CSV accuracy, auth permissions, and query timeouts non-negotiable. We hit the launch date, and scheduled a 1-week cleanup sprint right after.'",
    followUps: [
      "Looking back, was there anything you cut that hurt user adoption?",
    ],
  },

  // =========================================================================
  // TECHNICAL & SYSTEMS
  // =========================================================================
  {
    id: "tech-rate-limiter-design",
    title: "Distributed Rate Limiter & Backpressure",
    prompt:
      "Design a distributed rate limiting service for a public API serving 50,000 requests per second across multiple regions. Walk through algorithms, state storage, and failure modes.",
    category: "technical",
    roles: ["software-engineer", "solutions-architect", "engineering-manager"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Advanced",
    topic: "System Architecture",
    estimatedMinutes: 10,
    recommendedSeconds: 240,
    whyAsked:
      "Tests practical distributed systems thinking: latency budgets, consistency vs. availability trade-offs, algorithm choice, and graceful degradation when state stores degrade.",
    instructions: [
      "Clarify requirements first (per-user vs. per-tenant keys, hard vs. soft limits, latency budget).",
      "Compare algorithms (Token Bucket vs. Sliding Window) and justify your pick.",
      "Explicitly address Redis/cache failure modes (fail-open vs. fail-closed) and multi-region sync.",
    ],
    suggestedStructure: {
      framework: "Requirements → Algorithm → Architecture → Failure Modes",
      steps: [
        {
          label: "Requirements & Constraints",
          guidance: "Clarify 50k RPS peak, <5ms overhead, key granularity, and HTTP 429 headers.",
        },
        {
          label: "Algorithm Selection",
          guidance: "Justify Token Bucket or Sliding Window Counter for burst handling and memory efficiency.",
        },
        {
          label: "Data Path & Storage",
          guidance: "Redis cluster with atomic Lua scripts + local in-memory token batching for hot keys.",
        },
        {
          label: "Failure Modes & Trade-offs",
          guidance: "Discuss fail-open vs. fail-closed, regional eventual consistency, and hot-key mitigation.",
        },
      ],
    },
    rubric: [
      {
        id: "algorithm",
        criterion: "Algorithm & Burst Reasoning",
        description: "Compares rate-limiting algorithms (token bucket, sliding window, leaky bucket).",
        keywords: ["token bucket", "sliding window", "burst", "fixed window", "counter", "refill"],
        weight: 25,
      },
      {
        id: "atomicity",
        criterion: "Low-Latency Atomic State",
        description: "Addresses race conditions, atomic updates (Lua/Redis), and latency budget.",
        keywords: ["redis", "lua", "atomic", "latency", "memory", "in-memory", "cache", "key"],
        weight: 30,
      },
      {
        id: "resilience",
        criterion: "Failure Modes & Multi-Region",
        description: "Discusses fail-open/closed, hot keys, and cross-region trade-offs.",
        keywords: ["fail-open", "fail-closed", "region", "consistency", "hot key", "fallback", "429"],
        weight: 45,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Target <3ms p99 overhead at API gateway. Choose Token Bucket for controlled bursts with compact state (tokens + last_refill). Store regional counters in Redis using atomic Lua scripts; for multi-region, keep regional quotas local with async gossip or consistent hashing per tenant to avoid cross-region RTT. On Redis timeout, fail-open with local in-memory fallback limits and emit alerts rather than taking down healthy traffic.'",
    followUps: [
      "How would you handle a single tenant sending 30,000 RPS (hot key)?",
      "What response headers should clients receive so well-behaved SDKs back off?",
    ],
  },
  {
    id: "tech-production-debugging",
    title: "Diagnosing Tail Latency Spikes in Production",
    prompt:
      "After a routine deployment, p99 latency on your core checkout endpoint jumps from 180ms to 2.4s while CPU stays under 40% and error rate is near zero. How do you investigate and mitigate?",
    category: "technical",
    roles: ["software-engineer", "solutions-architect", "engineering-manager"],
    seniorities: ["mid", "senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Debugging & Observability",
    estimatedMinutes: 8,
    recommendedSeconds: 210,
    whyAsked:
      "Reveals systematic production triage instincts: separating mitigation from root cause, interpreting low-CPU/high-latency symptoms (locks, connection pools, downstream stalls), and using telemetry.",
    instructions: [
      "Mitigate customer impact early (check deploy diff, feature flags, rollback criteria) before deep forensics.",
      "Explain why CPU < 40% + high p99 points toward I/O wait, lock contention, thread/connection pool exhaustion, or GC pauses.",
    ],
    suggestedStructure: {
      framework: "Stabilize → Isolate Telemetry → Hypothesize → Prevent",
      steps: [
        {
          label: "Immediate Triage & Mitigation",
          guidance: "Verify scope, check recent deploy/config changes, and prepare rollback or flag toggle.",
        },
        {
          label: "Trace & Breakdown",
          guidance: "Inspect distributed traces (app vs. DB vs. external calls) and queue wait times.",
        },
        {
          label: "Low-CPU Root Causes",
          guidance: "Check DB connection pool saturation, lock contention, N+1 queries, or DNS/TLS timeouts.",
        },
        {
          label: "Post-Incident Guardrail",
          guidance: "Add canary p99 gates, pool saturation metrics, or query-plan checks.",
        },
      ],
    },
    rubric: [
      {
        id: "mitigation",
        criterion: "Mitigation-First Mindset",
        description: "Considers rollback, feature flag, or traffic shifting to protect users first.",
        keywords: ["rollback", "flag", "canary", "mitigate", "diff", "deploy", "impact"],
        weight: 25,
      },
      {
        id: "telemetry",
        criterion: "Structured Observability",
        description: "Uses distributed traces, span breakdowns, logs, and resource saturation signals.",
        keywords: ["trace", "span", "p99", "histogram", "logs", "downstream", "latency"],
        weight: 30,
      },
      {
        id: "diagnosis",
        criterion: "Accurate Low-CPU Hypotheses",
        description: "Identifies pool exhaustion, locks, I/O blocking, N+1 queries, or GC pauses.",
        keywords: ["connection pool", "lock", "wait", "n+1", "timeout", "i/o", "thread", "queue"],
        weight: 45,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'First check if the deploy can be safely rolled back or flag-disabled to stop user bleed. Because CPU is low and errors are low, threads are likely waiting on I/O or locks. I'd pull distributed traces to see which span grew (app wait vs. DB query vs. third-party call), check DB connection pool wait time and active locks, and compare query plans from the recent release.'",
    followUps: [
      "If rolling back doesn't immediately clear the latency, what external factors would you check?",
    ],
  },
  {
    id: "tech-experiment-metric-paradox",
    title: "A/B Experiment Paradox & Metric Integrity",
    prompt:
      "An A/B test on a recommendation carousel shows a +12% lift in click-through rate (p < 0.01), yet 7-day overall retention and revenue per user are flat-to-slightly negative. Walk through how you diagnose and advise the team.",
    category: "technical",
    roles: ["data-scientist", "product-manager"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Advanced",
    topic: "Experimentation & Causal Inference",
    estimatedMinutes: 8,
    recommendedSeconds: 210,
    whyAsked:
      "Evaluates whether you fall for vanity local metrics or diagnose cannibalization, novelty effects, clickbait bias, and sample ratio mismatch.",
    instructions: [
      "Check instrumentation sanity first (SRM, logging bias, triggering).",
      "Explore behavioral hypotheses: clickbait/curiosity gap, cannibalizing higher-intent surfaces, or novelty effect.",
      "Give a concrete ship / iterate / hold recommendation with guardrail metrics.",
    ],
    suggestedStructure: {
      framework: "Sanity Check → Behavioral Decomposition → Segment Analysis → Recommendation",
      steps: [
        {
          label: "Validity Checks",
          guidance: "Verify Sample Ratio Mismatch (SRM), exposure logging, and variance/outliers.",
        },
        {
          label: "Behavioral Hypotheses",
          guidance: "Assess clickbait/bounce rate, cannibalization of organic search, and novelty decay.",
        },
        {
          label: "Segmented Deep Dive",
          guidance: "Cut by new vs. returning users, dwell time, and downstream conversion.",
        },
        {
          label: "Decision & Next Test",
          guidance: "Recommend holding broad launch and optimizing for post-click quality.",
        },
      ],
    },
    rubric: [
      {
        id: "validity",
        criterion: "Experiment Integrity Checks",
        description: "Checks SRM, logging bugs, triggering conditions, and statistical power.",
        keywords: ["srm", "sample ratio", "logging", "trigger", "novelty", "outlier", "power"],
        weight: 30,
      },
      {
        id: "cannibalization",
        criterion: "Proxy vs. North Star Reasoning",
        description: "Identifies clickbait/short-dwell clicks or cannibalization of higher-converting flows.",
        keywords: ["cannibal", "dwell", "bounce", "clickbait", "funnel", "conversion", "guardrail"],
        weight: 40,
      },
      {
        id: "recommendation",
        criterion: "Clear Decision Guidance",
        description: "Gives a concrete recommendation rather than sitting on the fence.",
        keywords: ["do not ship", "hold", "segment", "iterate", "objective", "recommend"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'First verify instrumentation—no Sample Ratio Mismatch or duplicate click events. Next inspect post-click depth: if CTR rose 12% while downstream conversion and retention stayed flat, the carousel is likely attracting low-intent curiosity clicks or stealing traffic from high-intent search. I'd cut by user tenure and dwell time, recommend holding the launch, and retrain/re-rank toward qualified engagement rather than raw clicks.'",
    followUps: [
      "How long would you run a follow-up test to rule out novelty effect?",
    ],
  },
  {
    id: "tech-enterprise-migration-arch",
    title: "Zero-Downtime Legacy Migration Architecture",
    prompt:
      "A regulated enterprise customer wants to migrate a mission-critical monolithic reporting workload to a cloud-native architecture without downtime or data discrepancy. Outline your technical approach.",
    category: "technical",
    roles: ["solutions-architect", "software-engineer", "engineering-manager"],
    seniorities: ["senior", "staff", "manager"],
    difficulty: "Advanced",
    topic: "Cloud & Migration Architecture",
    estimatedMinutes: 8,
    recommendedSeconds: 210,
    whyAsked:
      "Assesses real-world migration discipline: strangler-fig decomposition, dual-write/shadow verification, compliance controls, and reversible cutover.",
    instructions: [
      "Avoid 'big bang' cutovers; explain incremental strangler-fig and shadow-read validation.",
      "Include reconciliation checks and instant rollback criteria.",
    ],
    suggestedStructure: {
      framework: "Discovery → Strangler Pattern → Shadow Parity → Reversible Cutover",
      steps: [
        {
          label: "Constraints & Compliance",
          guidance: "Clarify audit trail, PII encryption, SLA windows, and downstream consumers.",
        },
        {
          label: "Incremental Extraction",
          guidance: "Route via API gateway/strangler facade and replicate data via CDC.",
        },
        {
          label: "Shadow Comparison",
          guidance: "Run dark reads/shadow comparisons to verify 100% output parity.",
        },
        {
          label: "Phased Cutover & Rollback",
          guidance: "Shift traffic by tenant/cohort with automated discrepancy rollback.",
        },
      ],
    },
    rubric: [
      {
        id: "incremental",
        criterion: "Incremental Pattern",
        description: "Uses strangler-fig, CDC, or phased routing instead of big-bang cutover.",
        keywords: ["strangler", "cdc", "phased", "incremental", "gateway", "adapter"],
        weight: 35,
      },
      {
        id: "parity",
        criterion: "Data Parity & Reconciliation",
        description: "Includes shadow execution, checksums, or automated reconciliation.",
        keywords: ["shadow", "parity", "reconcil", "verify", "diff", "audit", "checksum"],
        weight: 35,
      },
      {
        id: "rollback",
        criterion: "Compliance & Rollback Safety",
        description: "Addresses rollback paths and regulatory/security constraints.",
        keywords: ["rollback", "encryption", "compliance", "sla", "canary", "revert"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Avoid big-bang cutover. Place an API facade in front of the monolith, stream database changes via CDC to the new store, and run shadow queries comparing legacy vs. cloud outputs for two billing cycles. Only after zero-diff parity and security sign-off do we shift read traffic 5% -> 25% -> 100% with an instant routing rollback.'",
    followUps: [
      "How do you handle schema differences that make 1-to-1 row comparisons tricky?",
    ],
  },
  {
    id: "tech-data-leakage-modeling",
    title: "Preventing Data Leakage & Drift in Production ML",
    prompt:
      "You are building a churn prediction model for a subscription product. Offline AUC is 0.94, but in production precision collapses in week two. What likely happened and how do you fix the pipeline?",
    category: "technical",
    roles: ["data-scientist", "software-engineer"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "ML Systems & Reliability",
    estimatedMinutes: 7,
    recommendedSeconds: 180,
    whyAsked:
      "Tests practical ML engineering beyond notebook accuracy—specifically temporal target leakage, training-serving skew, and feature drift.",
    instructions: [
      "Walk through temporal leakage examples (e.g., cancellation-support tickets created right before churn).",
      "Contrast offline feature generation with online serving features.",
    ],
    suggestedStructure: {
      framework: "Leakage Audit → Serving Skew → Time-Aware Validation → Monitoring",
      steps: [
        {
          label: "Target Leakage Check",
          guidance: "Inspect top feature importances for post-decision or future-correlated signals.",
        },
        {
          label: "Training-Serving Skew",
          guidance: "Compare offline SQL aggregates vs. online feature store timestamps.",
        },
        {
          label: "Point-in-Time Splits",
          guidance: "Replace random splits with strict temporal backtesting and prediction horizons.",
        },
        {
          label: "Production Monitoring",
          guidance: "Track feature distribution drift, null rates, and delayed outcome calibration.",
        },
      ],
    },
    rubric: [
      {
        id: "leakage",
        criterion: "Temporal Leakage Diagnosis",
        description: "Identifies features containing future or post-outcome information.",
        keywords: ["leakage", "future", "timestamp", "point-in-time", "feature importance", "target"],
        weight: 40,
      },
      {
        id: "skew",
        criterion: "Training-Serving Skew",
        description: "Checks mismatch between offline training transforms and live serving pipeline.",
        keywords: ["skew", "feature store", "pipeline", "null", "offline", "online", "latency"],
        weight: 30,
      },
      {
        id: "validation",
        criterion: "Time-Based Validation & Drift",
        description: "Uses temporal cross-validation and monitors drift/calibration in production.",
        keywords: ["temporal", "time split", "drift", "calibration", "monitor", "horizon"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'A 0.94 AUC followed by live collapse is a classic signature of temporal leakage or serving skew. First I'd inspect top features for post-churn proxies (like billing retry failures or cancellation page visits) and verify point-in-time joins. Then I'd enforce temporal train/test splits matching the 30-day action window and align offline/online feature definitions.'",
    followUps: [
      "What business metric would you pair with AUC before shipping the retrained model?",
    ],
  },

  // =========================================================================
  // CASE & PRODUCT SENSE
  // =========================================================================
  {
    id: "case-activation-drop",
    title: "Diagnosing a 18% Onboarding Activation Drop",
    prompt:
      "Weekly new signups are steady, but 7-day activation for new accounts dropped 18% over the past three weeks. How do you diagnose the cause and decide what to do next?",
    category: "case",
    roles: ["product-manager", "data-scientist", "product-designer"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "Metrics & Root Cause",
    estimatedMinutes: 8,
    recommendedSeconds: 210,
    whyAsked:
      "Classic product execution diagnostic: tests structured hypothesis trees, isolating internal vs. external causes, and avoiding knee-jerk feature changes.",
    instructions: [
      "Confirm the metric definition and telemetry integrity before hypothesizing.",
      "Segment by platform, acquisition channel, geography, and funnel step.",
      "Prioritize hypotheses systematically before proposing a fix.",
    ],
    suggestedStructure: {
      framework: "Verify Data → Segment Funnel → Internal vs. External → Action Plan",
      steps: [
        {
          label: "Data & Definition Check",
          guidance: "Verify logging changes, bot signups, or activation definition shifts.",
        },
        {
          label: "Funnel & Segment Cut",
          guidance: "Isolate which step broke and whether it's iOS/Web/Channel-specific.",
        },
        {
          label: "Internal vs. External Drivers",
          guidance: "Check recent releases, latency/errors, email deliverability, and marketing mix.",
        },
        {
          label: "Mitigation & Validation",
          guidance: "Fix the sharpest bottleneck first and measure cohort recovery.",
        },
      ],
    },
    rubric: [
      {
        id: "data-integrity",
        criterion: "Telemetry & Definition Check",
        description: "Checks analytics instrumentation, event drops, or denominator shifts (spam/bots).",
        keywords: ["logging", "telemetry", "definition", "bot", "spam", "tracking", "event"],
        weight: 25,
      },
      {
        id: "segmentation",
        criterion: "Funnel & Cohort Segmentation",
        description: "Slices by platform, funnel step, channel, and user segment.",
        keywords: ["segment", "funnel", "step", "platform", "channel", "cohort", "mobile", "web"],
        weight: 40,
      },
      {
        id: "action",
        criterion: "Prioritized Diagnosis & Fix",
        description: "Separates internal releases/bugs from external traffic shifts and defines next action.",
        keywords: ["release", "latency", "hypothesis", "fix", "rollback", "experiment", "validate"],
        weight: 35,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Start by verifying activation event logging and checking if signup mix shifted (e.g., an ad campaign bringing low-intent traffic). Next break down the onboarding funnel step-by-step across web/iOS/Android to isolate where the 18% drop concentrates. Cross-reference with recent releases, verification email deliverability, and API errors—then patch or roll back the broken step.'",
    followUps: [
      "What if the drop only happens for users invited by teammates rather than self-serve signups?",
    ],
  },
  {
    id: "case-ai-assistant-product",
    title: "Designing a B2B Workflow Feature from Scratch",
    prompt:
      "Design a new capability for a collaborative workspace tool that helps distributed teams run better weekly project reviews. Walk through users, pain points, solution, and success metrics.",
    category: "case",
    roles: ["product-manager", "product-designer"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "Product Sense & Design",
    estimatedMinutes: 9,
    recommendedSeconds: 240,
    whyAsked:
      "Tests user-first product thinking: resisting jumping straight to features, picking a high-leverage user segment, and defining meaningful metrics with guardrails.",
    instructions: [
      "Explicitly narrow to one target persona/segment and state why.",
      "Identify 2–3 acute pain points before proposing solutions.",
      "Include one key risk or guardrail metric (e.g., notification fatigue or shallow check-ins).",
    ],
    suggestedStructure: {
      framework: "Goal → Target User → Pain Points → Solution → Metrics & Risks",
      steps: [
        {
          label: "Clarify Goal",
          guidance: "Define what 'better weekly reviews' means (fewer status meetings, faster blocker resolution).",
        },
        {
          label: "Target Segment",
          guidance: "Pick one primary persona (e.g., cross-functional leads across time zones) and justify.",
        },
        {
          label: "Pain Points & Solution",
          guidance: "Address prep overhead and buried risks with an async digest + blocker escalation flow.",
        },
        {
          label: "Metrics & Guardrails",
          guidance: "Pair adoption/resolution metrics with a guardrail against noise.",
        },
      ],
    },
    rubric: [
      {
        id: "segmentation",
        criterion: "Clear User Segment Choice",
        description: "Selects a specific user segment and articulates their workflow context.",
        keywords: ["persona", "segment", "distributed", "time zone", "lead", "manager", "contributor"],
        weight: 25,
      },
      {
        id: "pain-to-solution",
        criterion: "Pain-Driven Solutioning",
        description: "Connects distinct pain points to concrete, lightweight workflow design.",
        keywords: ["pain", "blocker", "async", "context", "trade-off", "workflow", "prioritize"],
        weight: 40,
      },
      {
        id: "metrics-guardrails",
        criterion: "Balanced Metrics & Guardrails",
        description: "Defines North Star outcome plus a guardrail for quality or fatigue.",
        keywords: ["metric", "retention", "adoption", "guardrail", "fatigue", "time saved", "resolution"],
        weight: 35,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Focus on distributed cross-functional leads spending 90 minutes assembling status docs. Core pain: updates are scattered and blockers surface too late. Design an async pre-read builder that pulls milestone diffs, prompts owners for a 60-second Red/Yellow/Green risk note, and tracks blocker resolution. North Star: weekly active teams resolving >=1 flagged risk within 48h; guardrail: review prep time under 10 minutes.'",
    followUps: [
      "What would you cut from v1 to ship an experiment in 3 weeks?",
    ],
  },
  {
    id: "case-design-critique-accessibility",
    title: "Balancing Density, Clarity, and Accessibility",
    prompt:
      "Enterprise power users want a dense, keyboard-first analytics table, while new users find the screen overwhelming and accessibility audits flagged contrast and focus issues. How do you redesign the experience?",
    category: "case",
    roles: ["product-designer", "product-manager"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "Interaction Design & Accessibility",
    estimatedMinutes: 7,
    recommendedSeconds: 180,
    whyAsked:
      "Evaluates design judgment when two real user needs collide—specifically progressive disclosure, information hierarchy, and WCAG compliance without dumbing down power workflows.",
    instructions: [
      "Avoid splitting into two completely separate unmaintainable products unless justified.",
      "Explain concrete layout, progressive disclosure, keyboard navigation, and WCAG contrast choices.",
    ],
    suggestedStructure: {
      framework: "Audit → Hierarchy & Modes → Accessibility → Validation",
      steps: [
        {
          label: "Reframe Tension",
          guidance: "Show that clarity and density aren't opposites—clutter is.",
        },
        {
          label: "Progressive Disclosure",
          guidance: "Use clean default columns, saved views, density toggle, and contextual detail drawers.",
        },
        {
          label: "Accessibility Standards",
          guidance: "Fix WCAG AA contrast, visible focus rings, ARIA table semantics, and keyboard shortcuts.",
        },
        {
          label: "Usability Validation",
          guidance: "Test task completion speed for power users and comprehension for new users.",
        },
      ],
    },
    rubric: [
      {
        id: "progressive-disclosure",
        criterion: "Progressive Disclosure & Hierarchy",
        description: "Separates primary metrics from secondary controls via defaults, presets, or drawers.",
        keywords: ["hierarchy", "progressive", "preset", "density", "drawer", "default", "clutter"],
        weight: 35,
      },
      {
        id: "accessibility",
        criterion: "Concrete Accessibility Fixes",
        description: "Addresses WCAG contrast, focus order, keyboard navigation, and screen reader semantics.",
        keywords: ["wcag", "contrast", "focus", "keyboard", "aria", "screen reader", "accessible"],
        weight: 35,
      },
      {
        id: "validation",
        criterion: "Dual-Cohort Testing",
        description: "Validates with both power users and first-time users.",
        keywords: ["usability", "power user", "new user", "task", "time", "feedback", "iterate"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Power users need speed and scanability, not unstyled clutter. Keep a shared component system with a compact/comfortable density toggle, clean starter column presets, and an inspect drawer for deep fields. Simultaneously enforce 4.5:1 text contrast, explicit keyboard shortcuts with a ? legend, and roving focus states—then benchmark task speed across both cohorts.'",
    followUps: [
      "How would you partner with engineering so accessibility regressions don't creep back in?",
    ],
  },
  {
    id: "case-enterprise-discovery",
    title: "Technical Discovery for a Skeptical Buyer",
    prompt:
      "During a technical discovery call, a VP of Engineering says: 'We already built an internal script that works fine, and our security team blocks external SaaS.' How do you run the conversation and structure a proof-of-value?",
    category: "case",
    roles: ["solutions-architect", "product-manager"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "Customer Discovery & Strategy",
    estimatedMinutes: 7,
    recommendedSeconds: 180,
    whyAsked:
      "Tests consultative discovery rather than pitching features: uncovering hidden maintenance costs, de-risking security early, and scoping a crisp PoV.",
    instructions: [
      "Validate their existing approach before probing for gaps.",
      "Separate security architecture blockers from functional value.",
      "Define measurable exit criteria for a time-boxed Proof of Value (PoV).",
    ],
    suggestedStructure: {
      framework: "Validate → Uncover Cost → De-risk Security → Time-boxed PoV",
      steps: [
        {
          label: "Acknowledge & Probe",
          guidance: "Ask what their script handles well and where maintenance or edge cases hurt.",
        },
        {
          label: "Quantify Hidden Risk",
          guidance: "Explore bus-factor, scaling limits, audit logs, or compliance overhead.",
        },
        {
          label: "Security Architecture",
          guidance: "Clarify deployment options (VPC, SSO, SOC2, zero-data-retention) early.",
        },
        {
          label: "Focused PoV",
          guidance: "Propose a 2-week sandbox test with 2 clear success criteria.",
        },
      ],
    },
    rubric: [
      {
        id: "discovery",
        criterion: "Consultative Questions",
        description: "Asks open diagnostic questions rather than immediately pitching features.",
        keywords: ["ask", "understand", "maintenance", "bottleneck", "cost", "pain", "discover"],
        weight: 35,
      },
      {
        id: "security",
        criterion: "Proactive Security Alignment",
        description: "Addresses deployment boundaries, data residency, or InfoSec review early.",
        keywords: ["security", "infosec", "vpc", "soc2", "sso", "data", "compliance", "isolation"],
        weight: 35,
      },
      {
        id: "pov",
        criterion: "Measurable PoV Criteria",
        description: "Defines clear scope, timeline, and success metrics for a trial.",
        keywords: ["pov", "pilot", "success criteria", "weeks", "sandbox", "benchmark"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'First validate their internal tool and ask what triggers the most on-call upkeep or edge-case breakage. Simultaneously invite InfoSec into a 20-minute architecture review covering data flow, encryption, and self-hosted/VPC boundaries. Propose a 2-week sandbox PoV on one non-sensitive dataset with explicit pass/fail criteria.'",
    followUps: [
      "What if InfoSec review takes 6 weeks—how do you keep momentum without violating policy?",
    ],
  },

  // =========================================================================
  // SITUATIONAL JUDGMENT
  // =========================================================================
  {
    id: "sit-conflicting-exec-priorities",
    title: "Two Urgent Stakeholder Requests, One Sprint",
    prompt:
      "Two days into a sprint, Sales escalates an urgent enterprise feature request to close a Q4 deal, while Infrastructure warns a database capacity limit could fail during peak traffic next month. How do you handle this?",
    category: "situational",
    roles: [
      "product-manager",
      "engineering-manager",
      "software-engineer",
      "solutions-architect",
    ],
    seniorities: ["mid", "senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Prioritization & Escalation",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "Evaluates calm triage, framing trade-offs in shared business terms (revenue risk vs. reliability risk), and avoiding secret scope creep.",
    instructions: [
      "Verify facts on both sides before promising anything.",
      "Translate technical capacity risk into customer/revenue impact so both stakeholders compare apples to apples.",
    ],
    suggestedStructure: {
      framework: "Verify Facts → Quantify Risk → Co-create Options → Align Decision",
      steps: [
        {
          label: "Validate Urgency",
          guidance: "Check exact contract date/workaround for Sales and exact runway/headroom for Infra.",
        },
        {
          label: "Shared Risk Framing",
          guidance: "Frame DB outage risk in terms of existing ARR and SLA penalties.",
        },
        {
          label: "Creative Middle Path",
          guidance: "Explore low-effort interim mitigations (e.g., manual/scripted onboarding vs. full UI).",
        },
        {
          label: "Explicit Trade-off Call",
          guidance: "Present options and recommendation clearly to decision-makers.",
        },
      ],
    },
    rubric: [
      {
        id: "fact-check",
        criterion: "Fact Verification",
        description: "Probes actual deadlines, workarounds, and technical runway before reacting.",
        keywords: ["verify", "timeline", "workaround", "runway", "capacity", "contract", "facts"],
        weight: 30,
      },
      {
        id: "business-framing",
        criterion: "Unified Business Framing",
        description: "Translates reliability risk into customer/SLA/revenue impact.",
        keywords: ["sla", "outage", "risk", "revenue", "customer", "trade-off", "impact"],
        weight: 35,
      },
      {
        id: "alignment",
        criterion: "Transparent Options & Alignment",
        description: "Brings stakeholders together with concrete options rather than silent overcommitment.",
        keywords: ["option", "align", "decision", "defer", "mitigate", "communicate", "stakeholder"],
        weight: 35,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'First verify facts: is the Sales ask a hard blocker for signature or can a concierge/API workaround bridge 3 weeks? And how many days of DB headroom remain? Translate the DB risk into SLA outage impact for existing customers, propose an interim workaround for the deal while protecting the capacity fix, and align leadership on the explicit trade-off.'",
    followUps: [
      "What if leadership chooses the enterprise feature anyway—what safeguards do you put in place?",
    ],
  },
  {
    id: "sit-unclear-design-handoff",
    title: "Catching Gaps Right Before Launch",
    prompt:
      "During final QA 48 hours before a major launch, you discover an edge case where empty states and error recovery are missing on a primary workflow. Engineering says fixing it properly adds 3 days. What do you do?",
    category: "situational",
    roles: [
      "product-designer",
      "product-manager",
      "software-engineer",
      "engineering-manager",
    ],
    seniorities: ["junior", "mid", "senior"],
    difficulty: "Foundational",
    topic: "Launch Judgment",
    estimatedMinutes: 5,
    recommendedSeconds: 150,
    whyAsked:
      "Tests practical collaboration under launch pressure—evaluating user severity, lightweight fixes vs. delaying, and communication.",
    instructions: [
      "Assess how often real users hit the empty/error state and whether data loss or dead-ends occur.",
      "Propose tiered options (minimum safe recovery today + full polish fast-follow vs. launch delay).",
    ],
    suggestedStructure: {
      framework: "Assess Severity → Minimum Safe Fix → Align → Follow-Through",
      steps: [
        {
          label: "Impact Triage",
          guidance: "Check frequency, dead-end risk, and whether users can recover.",
        },
        {
          label: "Lightweight vs. Full Fix",
          guidance: "Scope a 2-hour safe fallback (clear copy + retry action) vs. 3-day polished state.",
        },
        {
          label: "Joint Call",
          guidance: "Review with PM and Eng Lead—delay only if data integrity or core flow fails.",
        },
      ],
    },
    rubric: [
      {
        id: "severity",
        criterion: "User Severity Assessment",
        description: "Distinguishes cosmetic polish from blocking dead-ends or silent failures.",
        keywords: ["severity", "dead end", "data loss", "frequency", "user", "recoverable"],
        weight: 35,
      },
      {
        id: "tiered-fix",
        criterion: "Pragmatic Mitigation Options",
        description: "Explores safe interim fallback vs. slipping launch date.",
        keywords: ["fallback", "retry", "interim", "delay", "fast-follow", "minimal", "option"],
        weight: 35,
      },
      {
        id: "teamwork",
        criterion: "Cross-Functional Communication",
        description: "Collaborates constructively without finger-pointing.",
        keywords: ["collaborate", "pm", "engineer", "align", "qa", "checklist"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'First check severity: if a user hits an error, are they stuck or losing work? Never ship a silent dead-end. Pair with engineering to see if a clean inline alert + retry button takes 2 hours using existing components; if even that risks stability or misleads users, advocate for a 48-hour hold with PM.'",
    followUps: [
      "How would you prevent missing edge states from reaching QA 48 hours before launch next time?",
    ],
  },
  {
    id: "sit-model-ethics-bias",
    title: "Handling Biased Signals in a Live Dataset",
    prompt:
      "While validating a prioritization score for customer support escalation, you notice a proxy feature correlates strongly with region and disadvantages smaller non-English accounts. The deadline is Friday. What do you do?",
    category: "situational",
    roles: ["data-scientist", "product-manager", "engineering-manager"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "Fairness & Decision Rigor",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "Measures ethical judgment, technical rigor in diagnosing proxy bias, and willingness to surface uncomfortable findings before shipping.",
    instructions: [
      "Quantify the disparity clearly so stakeholders understand the real customer impact.",
      "Propose concrete alternatives (remove/reweight proxy, stratified threshold, or human-in-loop review).",
    ],
    suggestedStructure: {
      framework: "Quantify Disparity → Escalate Clearly → Remediate → Monitor",
      steps: [
        {
          label: "Measure Impact",
          guidance: "Slice precision/false-negative rates across cohorts to show concrete harm.",
        },
        {
          label: "Escalate Transparently",
          guidance: "Present findings and business/reputation risk to PM and leadership.",
        },
        {
          label: "Technical Remediation",
          guidance: "Drop proxy feature, evaluate stratified performance, or ship a simpler rule-based baseline.",
        },
      ],
    },
    rubric: [
      {
        id: "quantify",
        criterion: "Cohort Disparity Quantification",
        description: "Measures error rates across affected groups rather than relying on aggregate metrics.",
        keywords: ["cohort", "slice", "disparity", "false negative", "proxy", "bias", "impact"],
        weight: 35,
      },
      {
        id: "ownership",
        criterion: "Principled Escalation",
        description: "Surfaces the risk promptly rather than silently shipping.",
        keywords: ["escalate", "block", "delay", "stakeholder", "risk", "transparent", "trust"],
        weight: 35,
      },
      {
        id: "remediation",
        criterion: "Practical Remediation",
        description: "Proposes removing proxy, retraining, or using an unbiased interim baseline.",
        keywords: ["remove", "retrain", "baseline", "threshold", "audit", "monitor"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'I would refuse to quietly ship an uncalibrated score. First quantify false-negative escalation rates by language/region so leadership sees the exact churn risk. Propose dropping the proxy feature and checking performance; if retraining misses Friday, ship a transparent rule-based SLA baseline while fixing the model.'",
    followUps: [
      "What ongoing monitoring ensures bias doesn't reappear as customer mix changes?",
    ],
  },

  // =========================================================================
  // LEADERSHIP & INFLUENCE
  // =========================================================================
  {
    id: "lead-underperforming-peer-report",
    title: "Coaching Through Repeated Missed Commitments",
    prompt:
      "A capable team member has missed key commitments two sprints in a row and has grown defensive in reviews. How do you approach the conversation and set a clear path forward?",
    category: "leadership",
    roles: ["engineering-manager", "product-manager", "software-engineer", "product-designer"],
    seniorities: ["senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Coaching & Feedback",
    estimatedMinutes: 7,
    recommendedSeconds: 180,
    whyAsked:
      "Assesses empathy balanced with accountability—specifically separating observation from assumption, diagnosing root causes, and setting concrete expectations.",
    instructions: [
      "Hold the conversation privately 1-on-1, starting with curiosity before judgment.",
      "Name specific observed behaviors/impact rather than character labels.",
      "End with concrete check-ins and measurable milestones.",
    ],
    suggestedStructure: {
      framework: "Observe → Listen → Diagnose → Commit & Follow Up",
      steps: [
        {
          label: "Private Opening (SBI)",
          guidance: "Share Situation–Behavior–Impact neutrally without accusation.",
        },
        {
          label: "Diagnostic Listening",
          guidance: "Check for unclear scope, hidden blockers, over-commitment, or burnout.",
        },
        {
          label: "Shared Plan",
          guidance: "Break upcoming work into smaller milestones with mid-week checkpoints.",
        },
        {
          label: "Accountability",
          guidance: "Agree on what success looks like over the next 2–4 weeks.",
        },
      ],
    },
    rubric: [
      {
        id: "sbi",
        criterion: "Specific, Non-Judgmental Feedback",
        description: "Focuses on observable behaviors and team impact rather than personality.",
        keywords: ["1:1", "private", "specific", "impact", "observed", "behavior", "commitment"],
        weight: 30,
      },
      {
        id: "curiosity",
        criterion: "Root-Cause Curiosity",
        description: "Explores blockers, estimation gaps, scope creep, or personal bandwidth.",
        keywords: ["listen", "blocker", "clarity", "scope", "support", "why", "perspective"],
        weight: 35,
      },
      {
        id: "milestones",
        criterion: "Clear Expectations & Follow-up",
        description: "Defines measurable milestones, cadence, and accountability.",
        keywords: ["milestone", "expectation", "check-in", "clear", "weeks", "measure", "accountable"],
        weight: 35,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Meet privately in a 1:1. Open with specific observations—two missed handoffs and how that affected QA—and ask openly what's getting in the way. Often defensiveness masks overwhelm or unclear estimation. Co-create smaller 2-day milestones, add a brief mid-sprint check-in, and document clear expectations for the next cycle.'",
    followUps: [
      "What if the pattern continues after 4 weeks of structured support?",
    ],
  },
  {
    id: "lead-cross-team-rfc",
    title: "Driving Alignment Without Direct Authority",
    prompt:
      "Tell me about a time you drove an important technical, process, or product change across multiple teams that did not report to you.",
    category: "leadership",
    roles: [
      "software-engineer",
      "product-manager",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["senior", "staff", "manager"],
    difficulty: "Advanced",
    topic: "Org Influence",
    estimatedMinutes: 7,
    recommendedSeconds: 195,
    whyAsked:
      "Senior+ individual contributors and leaders must move organizations through clarity, incentives, and trust rather than org-chart authority.",
    instructions: [
      "Explain why other teams initially resisted or had competing priorities.",
      "Show how you reduced adoption friction and tailored the message to each team's goals.",
    ],
    suggestedStructure: {
      framework: "Shared Pain → Coalition → Low-Friction Pilot → Org Adoption",
      steps: [
        {
          label: "Context & Resistance",
          guidance: "State the cross-team problem and why each team had different incentives.",
        },
        {
          label: "Listening & Coalition",
          guidance: "Show how you pre-wired stakeholders and incorporated their constraints.",
        },
        {
          label: "Low-Friction Rollout",
          guidance: "Describe migration tooling, templates, or pilot proof points.",
        },
        {
          label: "Sustained Impact",
          guidance: "Quantify adoption and lasting team improvements.",
        },
      ],
    },
    rubric: [
      {
        id: "incentives",
        criterion: "Incentive Awareness",
        description: "Recognizes competing team goals and frames benefits in their terms.",
        keywords: ["incentive", "priority", "team", "stakeholder", "benefit", "aligned", "concern"],
        weight: 35,
      },
      {
        id: "coalition",
        criterion: "Pre-wiring & Friction Reduction",
        description: "Built early champions, RFCs, or migration helpers instead of top-down mandates.",
        keywords: ["rfc", "pilot", "champion", "migration", "template", "feedback", "co-created"],
        weight: 35,
      },
      {
        id: "impact",
        criterion: "Measurable Org Impact",
        description: "Demonstrates sustained adoption and concrete results.",
        keywords: ["adopted", "teams", "%", "reduced", "incident", "faster", "result"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Four product squads were shipping duplicate auth checks with inconsistent error handling. Instead of mandating a rewrite, I interviewed each tech lead to list their pain points, built a drop-in SDK with one champion squad, and documented a 20-minute migration guide. All four teams adopted it within six weeks, cutting auth-related support tickets by 45%.'",
    followUps: [
      "Which team was hardest to convince, and what changed their mind?",
    ],
  },
  {
    id: "lead-tech-debt-investment",
    title: "Making the Business Case for Infrastructure Investment",
    prompt:
      "Engineering velocity has slowed due to flaky tests and brittle services, but product leadership wants 100% focus on new features this quarter. How do you negotiate a realistic balance?",
    category: "leadership",
    roles: ["engineering-manager", "software-engineer", "product-manager"],
    seniorities: ["senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Strategy & Negotiation",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "Shows whether you argue for engineering hygiene abstractly or tie reliability investments directly to delivery speed and customer outcomes.",
    instructions: [
      "Never ask for a vague 'tech debt sprint' without measurable delivery outcomes.",
      "Quantify the drag (PR wait time, incident hours, missed release dates) and propose targeted, incremental paydown.",
    ],
    suggestedStructure: {
      framework: "Quantify Drag → Tie to Roadmap → Targeted Proposal → Shared Metrics",
      steps: [
        {
          label: "Evidence of Drag",
          guidance: "Show concrete hours lost to flaky CI, rollbacks, or on-call interrupts.",
        },
        {
          label: "Shared Feature Goal",
          guidance: "Identify which upcoming product launches are directly threatened by current fragility.",
        },
        {
          label: "Incremental Allocation",
          guidance: "Propose fixed capacity (e.g., 20% or targeted pre-work) tied to specific milestones.",
        },
      ],
    },
    rubric: [
      {
        id: "quantify-drag",
        criterion: "Quantified Engineering Drag",
        description: "Uses concrete metrics like deploy frequency, CI time, or incident hours.",
        keywords: ["hours", "flaky", "deploy", "incident", "velocity", "lead time", "data"],
        weight: 35,
      },
      {
        id: "product-link",
        criterion: "Product Outcome Linkage",
        description: "Connects infra work directly to upcoming roadmap speed and reliability.",
        keywords: ["roadmap", "feature", "launch", "customer", "risk", "faster", "predictable"],
        weight: 35,
      },
      {
        id: "incremental",
        criterion: "Pragmatic Allocation Model",
        description: "Proposes measurable, incremental investment rather than halting all product work.",
        keywords: ["%", "allocation", "incremental", "target", "milestone", "measure", "agree"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Audit the last 6 weeks: e.g., flaky CI and hotfixes cost 28 engineer-days—nearly a full squad's capacity. Instead of requesting a feature freeze, propose reserving 20% capacity specifically for the two highest-drag modules blocking Q3 checkout work, with a shared target to cut PR cycle time by 40%.'",
    followUps: [
      "How do you ensure that 20% allocation actually fixes root causes instead of random cleanup?",
    ],
  },

  // =========================================================================
  // EXTRA ROLE-DEPTH QUESTIONS FOR RICH QUESTION BANK COVERAGE
  // =========================================================================
  {
    id: "tech-api-backward-compat",
    title: "Evolving a Public API Without Breaking Clients",
    prompt:
      "You need to overhaul a high-traffic REST/JSON payload structure used by hundreds of external mobile clients and third-party integrators. How do you design versioning, deprecation, and rollout?",
    category: "technical",
    roles: ["software-engineer", "solutions-architect"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "API Design & Evolution",
    estimatedMinutes: 7,
    recommendedSeconds: 180,
    whyAsked:
      "Tests practical API lifecycle thinking: additive changes, versioning trade-offs, consumer telemetry, and safe sunsetting.",
    instructions: [
      "Distinguish breaking vs. additive schema changes.",
      "Include consumer usage telemetry before sunsetting old versions.",
    ],
    suggestedStructure: {
      framework: "Contract Strategy → Adapter Layer → Telemetry → Sunset",
      steps: [
        {
          label: "Minimize Breaking Surface",
          guidance: "Prefer additive optional fields where possible; version explicitly when semantics shift.",
        },
        {
          label: "Translation / Adapter",
          guidance: "Translate v1/v2 at the edge so core business logic stays clean.",
        },
        {
          label: "Observability & Deprecation",
          guidance: "Log client versions, emit deprecation headers, and provide migration guides before sunset.",
        },
      ],
    },
    rubric: [
      {
        id: "versioning",
        criterion: "Additive & Versioning Strategy",
        description: "Covers additive evolution, explicit versioning, and adapter separation.",
        keywords: ["additive", "version", "breaking", "contract", "adapter", "backward"],
        weight: 35,
      },
      {
        id: "telemetry",
        criterion: "Consumer Visibility",
        description: "Tracks caller usage by version/client before deprecating.",
        keywords: ["telemetry", "metrics", "client", "header", "deprecation", "sunset"],
        weight: 35,
      },
      {
        id: "rollout",
        criterion: "Communication & Safe Cutover",
        description: "Plans migration window, warnings, and fallback.",
        keywords: ["window", "migrate", "guide", "rollback", "mobile", "compatible"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Keep changes additive whenever possible; for structural breaks, introduce /v2 or date-based versioning with an edge translator mapping to unified internal domain models. Emit Deprecation/Sunset headers, track active v1 caller IDs via API gateway logs, and support proactive outreach before turning down v1.'",
    followUps: [
      "Mobile users often don't update apps for months—how does that change your deprecation window?",
    ],
  },
  {
    id: "beh-mentorship-growth",
    title: "Leveling Up a Teammate",
    prompt:
      "Tell me about a time you mentored or coached someone through a challenging skill gap or major responsibility.",
    category: "behavioral",
    roles: [
      "software-engineer",
      "product-manager",
      "data-scientist",
      "engineering-manager",
      "product-designer",
      "solutions-architect",
    ],
    seniorities: ["mid", "senior", "staff", "manager"],
    difficulty: "Foundational",
    topic: "Mentorship & Growth",
    estimatedMinutes: 5,
    recommendedSeconds: 150,
    whyAsked:
      "Reveals how you multiply others—whether you give them ownership with guardrails rather than doing the work for them.",
    instructions: [
      "Highlight how you calibrated scaffolding: enough support without micromanaging.",
      "End with how the person grew independently afterward.",
    ],
    suggestedStructure: {
      framework: "STAR + Growth Outcome",
      steps: [
        {
          label: "Context & Gap",
          guidance: "What challenge they faced and why it mattered.",
        },
        {
          label: "Coaching Approach",
          guidance: "Pairing, design review rubrics, delegating visible ownership with safe checkpoints.",
        },
        {
          label: "Independent Outcome",
          guidance: "What they delivered on their own afterward.",
        },
      ],
    },
    rubric: [
      {
        id: "scaffolding",
        criterion: "Empowering Scaffolding",
        description: "Shows coaching through questions, pairing, or safe delegation rather than taking over.",
        keywords: ["paired", "feedback", "rubric", "owned", "guided", "autonomy", "checkpoint"],
        weight: 40,
      },
      {
        id: "outcome",
        criterion: "Tangible Growth Outcome",
        description: "Shows measurable growth or independent delivery by the mentee.",
        keywords: ["led", "shipped", "promoted", "independently", "confidence", "improved"],
        weight: 60,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'A junior engineer struggled to scope ambiguous tickets. Instead of breaking tasks down for them, I paired on writing one short technical brief together using a 3-question template, then reviewed their next two briefs before coding. Within a quarter they led a full integration project independently.'",
    followUps: [
      "How did you know when to step back?",
    ],
  },
  {
    id: "case-pricing-tier-change",
    title: "Evaluating a Freemium vs. Usage Pricing Shift",
    prompt:
      "Leadership is considering gating a popular free collaboration feature behind a paid tier to boost net dollar retention. How would you analyze this decision and design an evaluation?",
    category: "case",
    roles: ["product-manager", "data-scientist"],
    seniorities: ["senior", "staff"],
    difficulty: "Advanced",
    topic: "Monetization & Strategy",
    estimatedMinutes: 8,
    recommendedSeconds: 210,
    whyAsked:
      "Tests second-order systems thinking: short-term revenue lift vs. viral acquisition loop, brand trust, and customer backlash.",
    instructions: [
      "Analyze both direct conversion upside and indirect viral/word-of-mouth risk.",
      "Propose grandfathering or usage-threshold alternatives rather than binary paywalls.",
    ],
    suggestedStructure: {
      framework: "Acquisition Loop → Cohort Analysis → Alternatives → Rollout Test",
      steps: [
        {
          label: "Second-Order Effects",
          guidance: "Evaluate how free collaboration drives organic team invites and paid conversions later.",
        },
        {
          label: "Cohort Segmentation",
          guidance: "Measure which free cohorts convert vs. rely on the feature for viral spread.",
        },
        {
          label: "Smarter Packaging",
          guidance: "Contrast hard gating vs. generous free limits, admin controls, or grandfathering.",
        },
        {
          label: "Controlled Rollout",
          guidance: "Test with new cohorts first and track LTV/referral guardrails.",
        },
      ],
    },
    rubric: [
      {
        id: "second-order",
        criterion: "Viral & Retention Trade-off",
        description: "Weighs immediate upgrade revenue against organic invites and churn/trust.",
        keywords: ["viral", "referral", "invite", "trust", "churn", "ltv", "acquisition"],
        weight: 40,
      },
      {
        id: "packaging",
        criterion: "Nuanced Packaging Options",
        description: "Explores threshold/seat limits or enterprise governance instead of blunt paywalls.",
        keywords: ["threshold", "limit", "grandfather", "tier", "usage", "governance", "alternative"],
        weight: 30,
      },
      {
        id: "testing",
        criterion: "Cohort Rollout & Guardrails",
        description: "Tests on new cohorts cleanly with long-term guardrails.",
        keywords: ["cohort", "new users", "experiment", "guardrail", "ndr", "conversion"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Gating collaboration directly risks breaking the invite loop that feeds paid teams. First quantify how many paid workspaces started from free multi-user invites. Rather than hard-gating existing users, test a generous free seat/history cap for new signups while gating enterprise audit/permissions in paid tiers.'",
    followUps: [
      "How long after a pricing test do you wait before declaring victory?",
    ],
  },
  {
    id: "lead-incident-postmortem-culture",
    title: "Building Blameless Reliability Culture",
    prompt:
      "After two customer-facing incidents in a month, engineers are hesitant to deploy on Thursdays and product leaders want stricter manual approval gates. How do you respond?",
    category: "leadership",
    roles: ["engineering-manager", "software-engineer", "solutions-architect"],
    seniorities: ["senior", "staff", "manager"],
    difficulty: "Intermediate",
    topic: "Engineering Culture & Reliability",
    estimatedMinutes: 6,
    recommendedSeconds: 180,
    whyAsked:
      "Tests understanding of DORA/reliability principles: why manual approval theater slows recovery while automated safety and small batches improve both speed and stability.",
    instructions: [
      "Address leadership's legitimate desire for fewer outages while explaining why heavy manual gates backfire.",
      "Propose concrete automated safety nets (feature flags, canary rollouts, fast rollback).",
    ],
    suggestedStructure: {
      framework: "Acknowledge Goal → Diagnose Why Gates Backfire → Automated Safety → Metrics",
      steps: [
        {
          label: "Shared Goal",
          guidance: "Align with product leadership: zero repeat outages and predictable releases.",
        },
        {
          label: "Small Batches Over Gates",
          guidance: "Explain how manual queues create larger, riskier batch deploys.",
        },
        {
          label: "Technical Guardrails",
          guidance: "Roll out progressive delivery (canary, error-budget alerts, one-click rollback).",
        },
      ],
    },
    rubric: [
      {
        id: "batch-risk",
        criterion: "Small-Batch Safety Reasoning",
        description: "Explains why manual approval bottlenecks increase batch size and blast radius.",
        keywords: ["batch", "queue", "blast radius", "manual", "gate", "velocity", "mttr"],
        weight: 35,
      },
      {
        id: "guardrails",
        criterion: "Automated Safety Controls",
        description: "Proposes canary deploys, feature flags, automated rollback, or blameless postmortems.",
        keywords: ["canary", "feature flag", "rollback", "automated", "postmortem", "blameless"],
        weight: 40,
      },
      {
        id: "metrics",
        criterion: "Clear Reliability Signals",
        description: "Commits to tracking change failure rate and MTTR.",
        keywords: ["mttr", "failure rate", "alert", "slo", "track", "measure"],
        weight: 25,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Validate leadership's frustration—customers shouldn't feel instability. Show why manual CAB gates clump changes into larger, riskier deploys. Instead, tighten automated safety: require feature flags on risky paths, 10% canary bake times with auto-rollback on error spikes, and blameless postmortems with tracked action owners.'",
    followUps: [
      "What is the first change you'd implement this week for the highest ROI?",
    ],
  },
  {
    id: "tech-sql-query-optimization",
    title: "Scaling Search & Filtering Without Full Table Scans",
    prompt:
      "A customer dashboard lets users filter 80M event rows by tenant, date range, status, and free-text keyword, and queries now time out. Walk through indexing, query patterns, and storage options.",
    category: "technical",
    roles: ["software-engineer", "data-scientist", "solutions-architect"],
    seniorities: ["junior", "mid", "senior"],
    difficulty: "Intermediate",
    topic: "Databases & Performance",
    estimatedMinutes: 7,
    recommendedSeconds: 180,
    whyAsked:
      "Tests practical database fundamentals: composite index column order, keyset pagination vs. OFFSET, and knowing when Postgres/B-tree isn't enough for arbitrary text search.",
    instructions: [
      "Cover composite index ordering (tenant_id first, equality before range).",
      "Address pagination (`OFFSET` scaling issue vs. cursor/keyset pagination) and full-text or search engine offload.",
    ],
    suggestedStructure: {
      framework: "Measure Plan → Index & Partitioning → Pagination → Search Offload",
      steps: [
        {
          label: "Inspect Query Plan",
          guidance: "Use EXPLAIN ANALYZE to spot sequential scans, bad cardinality estimates, or leading-wildcard LIKE.",
        },
        {
          label: "Composite Index & Partitioning",
          guidance: "Lead with tenant_id + status + created_at; partition by month/tenant if needed.",
        },
        {
          label: "Cursor Pagination",
          guidance: "Replace deep OFFSET with keyset pagination.",
        },
        {
          label: "Text Search Strategy",
          guidance: "Use GIN/trigram or dedicated search index (OpenSearch/ClickHouse) for arbitrary keywords.",
        },
      ],
    },
    rubric: [
      {
        id: "indexing",
        criterion: "Composite Index & Partitioning",
        description: "Reasons correctly about index column selectivity, equality vs. range, and partitioning.",
        keywords: ["index", "composite", "explain", "partition", "b-tree", "tenant", "scan"],
        weight: 40,
      },
      {
        id: "pagination",
        criterion: "Pagination & Query Shape",
        description: "Addresses OFFSET degradation, cursor/keyset pagination, or wildcards.",
        keywords: ["cursor", "keyset", "offset", "wildcard", "like", "pagination"],
        weight: 30,
      },
      {
        id: "search",
        criterion: "Text Search Architecture",
        description: "Uses GIN/tsvector, trigram, or dedicated search/OLAP store for keyword queries.",
        keywords: ["gin", "tsvector", "trigram", "search", "elasticsearch", "opensearch", "clickhouse"],
        weight: 30,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Start with EXPLAIN ANALYZE. Put tenant_id first in composite indexes (equality before created_at range), replace OFFSET with keyset cursors, and partition hot event tables by time. Because `%keyword%` breaks B-tree indexes, back text search with Postgres GIN/tsvector or stream events to a dedicated search/columnar store.'",
    followUps: [
      "How do you handle exact total-count badges (`14,302 results`) without slowing down every filter change?",
    ],
  },
  {
    id: "beh-user-research-surprise",
    title: "Changing Direction After User Evidence",
    prompt:
      "Tell me about a time user feedback or research completely invalidated your team's initial assumption. How did you pivot?",
    category: "behavioral",
    roles: ["product-designer", "product-manager", "data-scientist", "software-engineer"],
    seniorities: ["junior", "mid", "senior"],
    difficulty: "Foundational",
    topic: "Customer Obsession",
    estimatedMinutes: 5,
    recommendedSeconds: 150,
    whyAsked:
      "Shows intellectual honesty and willingness to kill a favorite idea when real user behavior contradicts it.",
    instructions: [
      "Contrast what the team expected vs. what users actually did.",
      "Highlight how you synthesized the insight and aligned the team quickly.",
    ],
    suggestedStructure: {
      framework: "Assumption → Evidence → Pivot → Outcome",
      steps: [
        {
          label: "Initial Bet",
          guidance: "What the team built or proposed and why it seemed obvious.",
        },
        {
          label: "Contradicting Signal",
          guidance: "What usability sessions, support logs, or data revealed.",
        },
        {
          label: "Pivot & Result",
          guidance: "How you simplified or redirected the solution and what improved.",
        },
      ],
    },
    rubric: [
      {
        id: "humility",
        criterion: "Openness to Invalidation",
        description: "Clearly contrasts initial hypothesis with unexpected user behavior.",
        keywords: ["assumed", "expected", "surprised", "observed", "users", "research", "usability"],
        weight: 40,
      },
      {
        id: "pivot",
        criterion: "Decisive Pivot & Impact",
        description: "Shows fast iteration based on evidence and improved outcome.",
        keywords: ["pivoted", "simplified", "changed", "shipped", "%", "improved", "adoption"],
        weight: 60,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'We assumed power users wanted a visual rule builder for workflow automation. In five usability sessions, 4 of 5 struggled to map conditions and asked for plain pre-built templates they could tweak. We pivoted to a 6-template starter gallery with inline overrides, cutting time-to-first-automation in half.'",
    followUps: [
      "How did you keep the team energized after discarding weeks of work?",
    ],
  },
  {
    id: "sit-scope-creep-client",
    title: "Managing Scope Expansion Mid-Implementation",
    prompt:
      "Halfway through an enterprise onboarding integration, the customer's engineering lead adds three custom SSO and webhook requirements not in the original plan. How do you respond?",
    category: "situational",
    roles: ["solutions-architect", "product-manager", "engineering-manager"],
    seniorities: ["mid", "senior", "staff"],
    difficulty: "Intermediate",
    topic: "Scope & Stakeholder Management",
    estimatedMinutes: 6,
    recommendedSeconds: 165,
    whyAsked:
      "Tests commercial and technical boundaries—saying 'no, not in phase 1' constructively while protecting go-live dates.",
    instructions: [
      "Clarify which additions are truly mandatory for launch vs. nice-to-have.",
      "Protect the phase-1 go-live milestone with a structured Phase 2 backlog.",
    ],
    suggestedStructure: {
      framework: "Understand Why → Separate Must vs. Nice → Phase 1/2 Plan → Confirm",
      steps: [
        {
          label: "Diagnose Underlying Need",
          guidance: "Ask why each new ask surfaced now (security audit, internal team handoff).",
        },
        {
          label: "Protect Core Go-Live",
          guidance: "Show the timeline impact clearly and separate launch-critical vs. Phase 2.",
        },
        {
          label: "Written Alignment",
          guidance: "Confirm revised milestones or Phase 2 plan in writing with both sponsors.",
        },
      ],
    },
    rubric: [
      {
        id: "curiosity",
        criterion: "Uncovering Underlying Driver",
        description: "Probes whether standard patterns can satisfy the security/business goal.",
        keywords: ["why", "requirement", "standard", "goal", "security", "understand"],
        weight: 35,
      },
      {
        id: "phasing",
        criterion: "Phase 1 vs. Phase 2 Discipline",
        description: "Separates go-live essentials from follow-on enhancements with timeline transparency.",
        keywords: ["phase 1", "phase 2", "go-live", "timeline", "trade-off", "scope", "confirm"],
        weight: 65,
      },
    ],
    sampleOutline:
      "Sample Reference Outline: 'Start by exploring why the new asks appeared—often standard OIDC/webhooks cover 80% of the audit need without bespoke code. Present an explicit choice: keep the target go-live date with standard integration in Phase 1 and schedule custom extensions in Phase 2, or formally shift the launch date.'",
    followUps: [
      "What if the customer insists all three are launch blockers without moving the date?",
    ],
  },
];

export const QUESTION_TOPICS = Array.from(
  new Set(QUESTION_BANK.map((q) => q.topic))
).sort();

export function getQuestionById(id: string): QuestionItem | undefined {
  return QUESTION_BANK.find((q) => q.id === id);
}
