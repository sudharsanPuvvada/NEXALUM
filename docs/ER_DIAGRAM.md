# Database ER Diagram & Schema Design — AlumniBridge (NEXALUM)

Every core entity uses UUID primary keys, `created_at` / `updated_at` timestamps, soft deletion (`deleted_at`), and `college_id` tenant isolation to prevent cross-college data leakage.

```mermaid
erDiagram
    COLLEGES ||--o{ COLLEGE_DOMAINS : owns
    COLLEGES ||--o{ DEPARTMENTS : defines
    COLLEGES ||--o{ USERS : scopes
    USERS ||--o| STUDENT_PROFILES : has
    USERS ||--o| ALUMNI_PROFILES : has
    USERS ||--o{ EMPLOYMENT_HISTORY : records
    COMPANIES ||--o{ EMPLOYMENT_HISTORY : employs
    COMPANIES ||--o{ JOBS : hosts
    USERS ||--o{ USER_SKILLS : possesses
    SKILLS ||--o{ USER_SKILLS : tags
    JOBS ||--o{ JOB_SKILLS : requires
    SKILLS ||--o{ JOB_SKILLS : matches
    USERS ||--o{ SAVED_JOBS : bookmarks
    JOBS ||--o{ SAVED_JOBS : bookmarked_in
    USERS ||--o{ REFERRALS : requests_or_reviews
    JOBS ||--o{ REFERRALS : references
    USERS ||--o{ MENTORSHIP_AVAILABILITY : publishes
    USERS ||--o{ MENTORSHIP_REQUESTS : participates
    CONVERSATIONS ||--o{ CONVERSATION_MEMBERS : contains
    USERS ||--o{ CONVERSATION_MEMBERS : joins
    CONVERSATIONS ||--o{ MESSAGES : stores
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--|| USER_PREFERENCES : configures
    USERS ||--o{ REPORTS : submits
    USERS ||--o{ AUDIT_LOGS : triggers
```

## Key Relationships & Constraints
- **Tenant Isolation (`college_id`)**: `users`, `student_profiles`, `alumni_profiles`, `jobs`, `referrals`, `mentorship_requests`, `conversations`, `reports`, and `audit_logs` are indexed by `college_id`.
- **Duplicate Referral Prevention**: Unique partial constraint on `(student_id, alumni_id, job_id)` where status is `PENDING` or `ACCEPTED`, plus cooldown checks and per-student active request caps.
- **Multi-Employment Career Journey**: `employment_history` supports multiple dated roles per `user_id` (`is_current`, `start_date`, `end_date`, `designation`, `company_id`), enabling full career progression timelines.
- **Privacy Opt-In**: `alumni_profiles` stores explicit `is_discoverable`, `open_to_referrals`, `open_to_mentorship`, `show_email`, and `show_phone` flags.

See [schema.sql](./schema.sql) for the full normalized PostgreSQL DDL and [firestore.rules](../firestore.rules) for Cloud Firestore enforcement.
