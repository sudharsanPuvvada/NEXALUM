# Product Requirements Document (PRD) — AlumniBridge (NEXALUM)

**Tagline:** *Connecting Alumni. Unlocking Opportunities.*

## 1. Product Vision & Problem Statement
Students searching for internships and full-time roles struggle to discover and connect with relevant college alumni working at target companies. Today's workflow requires manually searching general networking sites, guessing college affiliation, sending cold connection requests, waiting indefinitely, and explaining job openings repeatedly.

**AlumniBridge (NEXALUM)** transforms an institution's alumni network into an **Alumni-to-Opportunity Network**:
`Job Opening -> Relevant Company -> Relevant Verified Alumni -> Structured Referral Request -> Progress Tracking`

## 2. User Roles & Permissions
1. **STUDENT**
   - Register via college email domain and complete profile (graduation year, department, skills, preferred roles, resume).
   - Search Company Intelligence pages and verified alumni (filtered by company, designation, skills, graduation year, department, experience, referral/mentorship opt-in).
   - Browse, filter, save/bookmark, and share external job opportunities.
   - Run the **Opportunity-to-Alumni Matcher** by pasting any job description or URL.
   - Submit structured referral requests (with duplicate prevention, cooldowns, and active request limits) and track status (`PENDING`, `ACCEPTED`, `DECLINED`, `REFERRED`, `COMPLETED`, `CANCELLED`).
   - Request 1-on-1 mentorship sessions and message alumni.
2. **ALUMNI**
   - Register and undergo verification (graduation record verification or admin approval; registration email alone never grants verified alumni status).
   - Maintain professional profile, multiple employment history records (supporting career journey timelines), skills, and LinkedIn/GitHub links.
   - Explicitly control privacy & availability: opt in/out of directory visibility, referral requests, and mentorship requests; hide personal contact info.
   - Post job openings, review incoming referral requests, download authorized resumes, accept/decline/request details/update referral progress, schedule mentorship slots, and message students.
3. **ADMIN (College-Scoped)**
   - Verify pending student and alumni identities within their institution.
   - Manage alumni profiles, companies, and reported postings/profiles.
   - View college-scoped analytics (students, verified alumni, companies represented, designation breakdown, referral outcomes, mentorship participation, monthly engagement) and export CSV reports.
   - Inspect audit logs for sensitive administrative actions.
4. **SUPER_ADMIN (Platform-Wide)**
   - Onboard new colleges/institutions and configure institution domains & verification policies.
   - Manage college-level administrators and monitor cross-platform system metrics while preserving tenant isolation.

## 3. Core Modules (A–J)
- **Module A:** Authentication, College Email & Graduation Verification, RBAC, Account Deactivation
- **Module B:** Professional Profiles, Multi-Employment Career History, Privacy Preferences
- **Module C:** Company Directory & Company Intelligence Pages
- **Module D:** Advanced Alumni Discovery (indexed search, pagination, sorting, opt-in privacy)
- **Module E:** Job Opportunity Hub (alumni-posted & student-shared, expiration dates, save/bookmark, report abuse)
- **Module F:** Direct Referral Management (structured workflow, anti-spam limits/cooldowns, idempotency, no-guarantee disclaimer)
- **Module G:** Alumni Mentorship Network (expertise filtering, time-slot availability, session lifecycle, optional ratings)
- **Module H:** Messaging & Notification Center (conversations, unread indicators, email/in-app preferences)
- **Module I:** Intelligent Opportunity-to-Alumni Matching (deterministic parser & transparent relevance scoring; optional AI enhancement)
- **Module J:** College Administration & Analytics Dashboard (Vercel Analytics + Firebase Analytics + institutional KPIs)
