# Security, Privacy, & Deployment Guide — AlumniBridge (NEXALUM)

## 1. Security & Privacy Controls
1. **Authentication & Verification Separation**:
   - Email registration alone **never** marks an alumni account as `VERIFIED`. Alumni verification requires matching graduation records or explicit College Admin approval.
2. **College-Scoped Tenant Isolation**:
   - All queries filter strictly by `collegeId`. Firestore Security Rules verify `request.auth != null` and matching `collegeId` on user claims/profiles unless role is `SUPER_ADMIN`.
3. **Consent-First Privacy**:
   - Alumni explicitly opt in to `isDiscoverable`, `openToReferrals`, and `openToMentorship`.
   - Personal email and phone numbers are masked unless explicitly consented (`showEmail`, `showPhone`).
   - Hidden or deactivated profiles are excluded from all search results and matcher rankings.
4. **Referral Anti-Abuse & Idempotency**:
   - Duplicate active referral requests for the same `(studentId, alumniId, jobId)` are rejected.
   - Per-student active referral cap (`MAX_ACTIVE_REFERRALS = 5`) and per-alumni cooldown (`24h` after decline/cancel) prevent spam.
   - Idempotency keys (`idempotencyKey`) prevent double-submissions on network retries.
   - Explicit UI disclaimer clarifies that an accepted referral request does **not** guarantee a referral or job interview.
5. **Secure File Uploads**:
   - Resume uploads validate MIME type (`application/pdf`, `.doc`, `.docx`) and max size (`5 MB`), stored in private Firebase Storage paths (`/resumes/{collegeId}/{userId}/...`) accessible only to the owner and authorized alumni reviewing a referral request.
6. **Audit Trails**:
   - All verification approvals, profile moderations, role changes, and tenant onboardings append immutable entries to `audit_logs`.

## 2. Analytics & Telemetry Management
- **Firebase Analytics (`G-1FD8Z9VJ4N`)**: Tracks page views and privacy-safe product events (`company_viewed`, `referral_requested`, `matcher_run`, `mentorship_requested`, etc.) without PII.
- **Vercel Analytics & Speed Insights**: Captures Web Vitals (LCP, INP, CLS) and privacy-friendly traffic analytics across Vercel edge deployments.

## 3. Deployment Instructions (Vercel + Firebase)
1. Push repository to GitHub (`sudharsanPuvvada/NEXALUM`).
2. Import the repository in **Vercel** (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. Enable **Vercel Analytics** and **Speed Insights** in the Vercel Project Dashboard.
4. Configure optional environment variables in Vercel Project Settings (`VITE_FIREBASE_*` overrides, optional `OPENAI_API_KEY` for AI-enhanced JD extraction).
5. Deploy Firestore & Storage rules via Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
6. For containerized deployment:
   ```bash
   docker build -t nexalum-alumnibridge .
   docker run -p 8080:80 nexalum-alumnibridge
   ```
