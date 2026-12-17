import { Link } from 'react-router-dom';
import { Card } from '@/components/ui';

export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/" className="text-xs font-semibold text-violet-700 hover:underline">
        ← Back to AlumniBridge
      </Link>
      <Card className="mt-4 p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Privacy Policy (Template for Institutional Legal Review)
        </h1>
        <p className="mt-2 text-xs text-slate-500">Effective Date: December 2026 · AlumniBridge (NEXALUM)</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            <strong>1. College-Scoped Isolation:</strong> Profile data, resumes, referral requests,
            and messages are strictly scoped to your verified educational institution tenant.
          </p>
          <p>
            <strong>2. Voluntary Alumni Participation:</strong> Alumni explicitly control directory
            discoverability, referral request opt-in, mentorship opt-in, and contact visibility.
            Personal phone numbers and email addresses are never exposed without explicit consent.
          </p>
          <p>
            <strong>3. Document Security:</strong> Student resumes are stored in private cloud
            storage buckets and shared only with alumni directly receiving a referral request.
          </p>
          <p>
            <strong>4. Telemetry & Analytics:</strong> AlumniBridge uses Firebase Analytics and
            Vercel Analytics to measure aggregate product performance without recording PII.
          </p>
        </div>
      </Card>
    </div>
  );
}

export function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/" className="text-xs font-semibold text-violet-700 hover:underline">
        ← Back to AlumniBridge
      </Link>
      <Card className="mt-4 p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Terms of Service (Template for Institutional Legal Review)
        </h1>
        <p className="mt-2 text-xs text-slate-500">Effective Date: December 2026 · AlumniBridge (NEXALUM)</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            <strong>1. No Guaranteed Referrals or Employment:</strong> Submitting or accepting a
            referral request facilitates professional review only and never implies a guaranteed
            referral, interview, or job offer.
          </p>
          <p>
            <strong>2. Anti-Spam & Respectful Conduct:</strong> Automated scraping, mass referral
            requests, or harassment of alumni or students results in immediate suspension.
          </p>
          <p>
            <strong>3. Identity Integrity:</strong> Misrepresenting graduation status or employer
            affiliation violates campus trust policies and is subject to audit and removal.
          </p>
        </div>
      </Card>
    </div>
  );
}
