# System Architecture — AlumniBridge (NEXALUM)

## 1. Architecture Overview
AlumniBridge is designed as a **multi-tenant, college-scoped SaaS web application** with a modular architecture that runs seamlessly on **Vercel** + **Firebase** while keeping clear domain boundaries so high-load modules (Search, Matching, Notifications) can be extracted into independent services as scale grows.

```mermaid
flowchart TD
    User["Student / Alumni / Admin Browser"] -->|"HTTPS + TLS"| VercelEdge["Vercel Edge Network & SPA Hosting"]
    VercelEdge --> ReactApp["React 19 + TypeScript + Vite + Tailwind CSS"]
    ReactApp -->|"Telemetry"| VercelAnalytics["Vercel Analytics & Speed Insights"]
    ReactApp -->|"Telemetry"| FirebaseAnalytics["Firebase Analytics (GA4)"]
    ReactApp -->|"Auth & JWT"| FirebaseAuth["Firebase Authentication"]
    ReactApp -->|"College-Scoped Queries"| Firestore["Cloud Firestore (Tenant-Isolated)"]
    ReactApp -->|"Signed Resume Uploads"| FirebaseStorage["Firebase Storage (Private Resumes)"]
    ReactApp -->|"/api/match, /api/health"| VercelAPI["Vercel Serverless Functions"]
```

## 2. Architectural Decisions & Trade-offs
1. **Modular Domain Services over Premature Microservices**:
   - Modules (`auth`, `profiles`, `companies`, `alumni`, `jobs`, `referrals`, `mentorship`, `messaging`, `notifications`, `matcher`, `admin`) live as cleanly separated TypeScript domain modules with Zod schemas and repository interfaces.
   - **Trade-off**: Faster iteration, unified type safety, zero network serialization overhead between modules today, while preserving clean extraction boundaries for Search (`OpenSearch`) or Async Notifications (`SQS`/Cloud Functions) later.
2. **Firebase + Vercel Serverless Hybrid with Local Fallback**:
   - Live Firebase Auth, Cloud Firestore, Firebase Storage, and Firebase Analytics (`nexalum-5aae5`) power production persistence and telemetry.
   - A deterministic repository adapter seamlessly falls back to a clearly labeled **Sample Demo Mode** when unauthenticated or running offline tests, ensuring zero broken screens and repeatable E2E/unit testing.
3. **Deterministic-First Intelligent Matching**:
   - The Opportunity-to-Alumni Matcher (`src/modules/matcher/matchingEngine.ts` + `/api/match`) uses deterministic NLP keyword/skill/seniority extraction first, returning transparent, explainable match signals rather than opaque scores. Optional LLM extraction can be enabled via `OPENAI_API_KEY` on `/api/match` without making AI a hard dependency.
4. **Multi-College Tenant Isolation**:
   - Every tenant-scoped document and SQL entity carries `collegeId`. Firestore Security Rules and client/server query guards enforce strict `collegeId` boundaries unless the actor is a `SUPER_ADMIN`.

## 3. Folder Structure
```text
NEXALUM/
├── api/                        # Vercel Serverless Functions (/api/health, /api/match)
├── docs/                       # PRD, Architecture, ER Diagram, API Spec, SQL Schema, Security
├── public/                     # Static assets
├── src/
│   ├── components/             # Shared UI primitives, layouts, charts, modals, states
│   ├── lib/                    # Firebase SDK init, Analytics (Firebase + Vercel), query client
│   ├── modules/
│   │   ├── auth/               # Auth context, login/register/reset, RBAC guards
│   │   ├── companies/          # Company directory & intelligence pages
│   │   ├── alumni/             # Alumni discovery, filters, profiles, career journey
│   │   ├── jobs/               # Job hub, posting, bookmarking, reporting
│   │   ├── referrals/          # Referral workflow, anti-spam limits, status tracking
│   │   ├── mentorship/         # Mentor discovery, time slots, sessions, feedback
│   │   ├── messaging/          # Conversations & real-time/reactive messages
│   │   ├── notifications/      # Notification center & preferences
│   │   ├── matcher/            # Opportunity-to-alumni deterministic + API matcher
│   │   ├── admin/              # College Admin & Super Admin verification & analytics
│   │   └── settings/           # Profile editor, privacy toggles, account deactivation
│   ├── pages/                  # Route-level page components
│   ├── store/                  # Reactive college-scoped data store + Firestore sync + seed data
│   ├── types/                  # Domain models & Zod validation schemas
│   └── test/                   # Vitest unit & integration test suites
├── firestore.rules             # College-scoped Firestore security rules
├── firestore.indexes.json      # Composite indexes for alumni & job search
├── storage.rules               # Private resume storage rules
├── vercel.json                 # Vercel SPA rewrites & security headers
├── Dockerfile                  # Production Nginx multi-stage container
└── .github/workflows/ci.yml    # Automated typecheck, test, and build CI
```

## 4. High-Load Extraction Roadmap
When traffic exceeds 100k+ users:
1. Extract **Alumni & Company Search** to dedicated OpenSearch/Typesense indexing workers.
2. Extract **Asynchronous Notifications & Email Delivery** to queue-backed workers (Cloud Tasks / SQS).
3. Extract **Document Scanning & Resume Processing** to isolated serverless workers with signed URLs.
