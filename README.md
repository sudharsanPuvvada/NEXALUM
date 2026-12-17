# NEXALUM · AlumniBridge

**Connecting Alumni. Unlocking Opportunities.**

An intelligent, multi-tenant **Alumni-to-Opportunity Network** built for colleges and universities. Instead of students cold-messaging strangers across general networking platforms, AlumniBridge organizes verified college alumni by **company, designation, technical skills, career journey, and explicit referral/mentorship availability**.

---

## Core Modules Implemented
1. **Authentication, Roles & Institutional Verification**:
   - Roles: `STUDENT`, `ALUMNI`, `ADMIN` (college-scoped), `SUPER_ADMIN` (multi-college).
   - Email registration never automatically grants verified alumni status; alumni require graduation record matching or College Admin approval.
   - Firebase Auth (`Email/Password` + Password Reset) alongside a clearly labeled **Sample Demo Mode** for instant role previews.
2. **Company Directory & Company Intelligence Pages**:
   - Searchable employer directory with verified alumni counts, department & seniority breakdowns, open referrers, active mentors, and company-linked job openings.
3. **Advanced Alumni Discovery & Career Journeys**:
   - Search & filter by company, designation, skills, graduation year, department, location, experience, and referral/mentorship opt-in.
   - Career progression timelines (`employmentHistory`) and strict privacy controls (phone/email hidden unless explicitly permitted).
4. **Job Opportunity Hub**:
   - Alumni-posted openings and student-shared external jobs with deadlines, work modes, bookmarking, and abuse/expiration reporting.
5. **Direct Referral Workflow & Anti-Abuse Protection**:
   - Structured referral requests with resume upload (PDF/DOC/DOCX <= 5 MB via Firebase Storage), status lifecycle (`PENDING → ACCEPTED → REFERRED → COMPLETED / DECLINED / CANCELLED`), idempotency keys, duplicate prevention, 5-active-request caps, and 24-hour decline cooldowns.
6. **Alumni Mentorship Network & Messaging**:
   - 1-on-1 mentorship scheduling with published alumni time slots, session tracking, feedback/ratings, college-scoped conversations, and in-app notifications.
7. **Intelligent Opportunity-to-Alumni Matcher**:
   - Paste any job description or URL to extract Company, Role, Required Skills, Experience, and Location deterministically (plus Vercel serverless `/api/match`), ranking alumni with transparent **Connection Relevance Signals**.
8. **College Admin & Super Admin Analytics Console**:
   - Verification queue with immutable `audit_logs`, moderation reports queue, Recharts company/designation analytics, CSV export, multi-college tenant onboarding, and live **Firebase Analytics + Vercel Analytics** diagnostics.

---

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form, Zod, Recharts, Lucide Icons
- **Backend / Cloud**: Firebase (`Auth`, `Cloud Firestore`, `Firebase Storage`, `Firebase Analytics`), Vercel (`@vercel/analytics`, `@vercel/speed-insights`, Serverless Functions in `/api`)
- **Testing & CI**: Vitest, React Testing Library, GitHub Actions (`.github/workflows/ci.yml`), Docker (`Dockerfile`, `nginx.conf`)

---

## Architecture & Documentation
- [Product Requirements Document](docs/PRD.md)
- [System Architecture & Extraction Roadmap](docs/ARCHITECTURE.md)
- [Database ER Diagram](docs/ER_DIAGRAM.md) & [PostgreSQL Schema](docs/schema.sql)
- [API Endpoint Specification](docs/API_SPEC.md)
- [Security, Privacy & Deployment Guide](docs/SECURITY_AND_DEPLOYMENT.md)

---

## Analytics & Firebase Configuration
The application integrates **both** telemetry stacks via `src/lib/analytics.ts`:
- **Firebase Analytics** (`projectId: nexalum-5aae5`, `measurementId: G-1FD8Z9VJ4N`) initialized safely via `isSupported()` + `getAnalytics(app)`.
- **Vercel Web Analytics & Speed Insights** (`<Analytics />` and `<SpeedInsights />`) plus custom privacy-safe domain event tracking (no PII recorded).

Override defaults locally by copying `.env.example` to `.env.local`.

---

## Local Development & Verification

```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # Strict TypeScript verification
npm test           # Run Vitest unit & integration test suite
npm run build      # Production build to dist/
```

## Deploying to Vercel & Firebase
1. Connect `https://github.com/sudharsanPuvvada/NEXALUM` to **Vercel** (`Framework: Vite`, `Build: npm run build`, `Output: dist`).
2. Enable **Analytics** and **Speed Insights** in the Vercel Project Dashboard.
3. Deploy Firebase Security Rules & Storage Rules:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
