# API Endpoint & Service Contract Specification (v1)

Base path: `/api/v1` (with Vercel Serverless handlers at `/api/*` and typed repository methods in `src/store/`).

## 1. Platform & Diagnostics
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check, environment mode, Firebase & Vercel readiness |
| `POST` | `/api/match` | Authenticated | Intelligent Opportunity-to-Alumni JD/URL extraction & ranking |

## 2. Authentication & Verification
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register Student or Alumni with college selection & domain check |
| `POST` | `/api/v1/auth/login` | Public | Sign in via Firebase Auth / session |
| `POST` | `/api/v1/auth/verify-email` | Authenticated | Verify institutional email token |
| `POST` | `/api/v1/auth/password-reset` | Public | Trigger Firebase password reset email |
| `POST` | `/api/v1/auth/deactivate` | Authenticated | Soft-deactivate user account & hide profile |

## 3. Profiles, Companies & Alumni Discovery
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/companies` | College-Scoped | List companies with verified alumni counts & open jobs |
| `GET` | `/api/v1/companies/:id` | College-Scoped | Company intelligence view (grouped alumni, jobs, mentors) |
| `GET` | `/api/v1/alumni` | College-Scoped | Paginated, indexed alumni search (company, role, skills, year, dept, availability) |
| `GET` | `/api/v1/alumni/:id` | College-Scoped | Full alumni profile + career progression timeline |
| `PUT` | `/api/v1/profiles/me` | Authenticated | Update profile, employment history, skills, privacy toggles |

## 4. Jobs, Referrals & Mentorship
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/jobs` | College-Scoped | Search/filter active, expired, closed job postings |
| `POST` | `/api/v1/jobs` | Student/Alumni | Post internal or external job opportunity with deadline |
| `POST` | `/api/v1/jobs/:id/bookmark` | Authenticated | Save/unsave job |
| `POST` | `/api/v1/jobs/:id/report` | Authenticated | Report inappropriate or expired posting |
| `POST` | `/api/v1/referrals` | Student | Submit idempotent referral request (enforces duplicate & cooldown checks) |
| `PATCH` | `/api/v1/referrals/:id` | Student/Alumni | Update status (`ACCEPTED`, `DECLINED`, `REFERRED`, `COMPLETED`, `CANCELLED`) |
| `GET` | `/api/v1/mentorship/mentors` | College-Scoped | Discover mentors by expertise & available slots |
| `POST` | `/api/v1/mentorship/requests` | Student | Schedule 1-on-1 mentorship session |
| `PATCH` | `/api/v1/mentorship/requests/:id` | Alumni/Student | Accept, decline, complete, or submit feedback/rating |

## 5. Messaging, Notifications & Administration
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/conversations` | Authenticated | List user conversations with unread counts |
| `POST` | `/api/v1/messages` | Authenticated | Send message within college-scoped conversation |
| `GET` | `/api/v1/notifications` | Authenticated | Fetch notifications & read status |
| `PUT` | `/api/v1/preferences` | Authenticated | Update notification & privacy preferences |
| `GET` | `/api/v1/admin/analytics` | Admin / SuperAdmin | College or global metrics + CSV export |
| `PATCH` | `/api/v1/admin/verifications/:userId` | Admin / SuperAdmin | Approve/reject alumni or student verification (logged to `audit_logs`) |
| `POST` | `/api/v1/superadmin/colleges` | SuperAdmin | Onboard new college tenant & domain rules |
