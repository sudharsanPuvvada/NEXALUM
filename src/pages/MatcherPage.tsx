import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Send, Sparkles, Wand2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { ReferralRequestModal } from '@/components/ReferralRequestModal';
import {
  extractOpportunityFromText,
  rankAlumniForOpportunity,
} from '@/modules/matcher/matchingEngine';
import { usePlatform } from '@/store/platformStore';
import { trackEvent } from '@/lib/analytics';
import type { AlumniMatchResult, ExtractedJobOpportunity, UserProfile } from '@/types/domain';

const SAMPLE_JDS = [
  {
    label: 'Amazon · SDE-1 (Backend)',
    url: 'https://www.amazon.jobs/en/jobs/sde-backend',
    text: 'Amazon is hiring a Software Development Engineer in Bengaluru (0-2 years experience). Required skills: Java, AWS, Distributed Systems, System Design, DynamoDB, Docker, Kubernetes.',
  },
  {
    label: 'Stripe · Full-Stack Engineer',
    url: 'https://stripe.com/jobs/checkout',
    text: 'Stripe Checkout team is seeking a Full-Stack Engineer (1+ years). Tech stack: TypeScript, React, Next.js, Node.js, GraphQL, Tailwind CSS.',
  },
  {
    label: 'Microsoft · Backend Azure',
    url: 'https://careers.microsoft.com/azure-data',
    text: 'Microsoft Azure Data Platform in Hyderabad is hiring a Backend Engineer. Skills: Java, Spring Boot, C++, PostgreSQL, Azure, Distributed Systems.',
  },
];

export function MatcherPage() {
  const { companies, scopedAlumni } = usePlatform();
  const [jobText, setJobText] = useState(SAMPLE_JDS[0].text);
  const [jobUrl, setJobUrl] = useState(SAMPLE_JDS[0].url);
  const [extracted, setExtracted] = useState<ExtractedJobOpportunity | null>(null);
  const [matches, setMatches] = useState<AlumniMatchResult[]>([]);
  const [hasRun, setHasRun] = useState(false);
  const [referralTarget, setReferralTarget] = useState<UserProfile | null>(null);

  const runMatcher = (e?: React.FormEvent) => {
    e?.preventDefault();
    const parsed = extractOpportunityFromText(jobText, jobUrl, companies);
    const ranked = rankAlumniForOpportunity(parsed, scopedAlumni, companies);
    setExtracted(parsed);
    setMatches(ranked);
    setHasRun(true);
    void trackEvent('matcher_executed', {
      companyName: parsed.companyName,
      matchCount: ranked.length,
    });
  };

  return (
    <AppShell>
      <PageHeader
        badge="Module I · Intelligent Alumni Matching"
        title="Opportunity-to-Alumni Matcher"
        subtitle="Paste any external job description or URL. AlumniBridge extracts requirements deterministically and ranks verified alumni with transparent relevance signals."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_JDS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setJobText(sample.text);
                  setJobUrl(sample.url);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-violet-300 hover:bg-violet-50"
              >
                Load: {sample.label}
              </button>
            ))}
          </div>

          <form onSubmit={runMatcher} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                External Job URL (optional)
              </label>
              <input
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="https://careers.company.com/..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Job Description Text
              </label>
              <textarea
                rows={7}
                value={jobText}
                onChange={(e) => setJobText(e.target.value)}
                placeholder="Paste the job title, company, required skills, and experience..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-violet-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95"
            >
              <Wand2 className="h-4 w-4" /> Extract & Rank Matching Alumni
            </button>
          </form>

          {extracted && (
            <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50/50 p-4 text-xs">
              <p className="font-bold text-violet-900">Extracted Opportunity Signals</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-slate-700">
                <div>
                  <span className="text-slate-500">Company:</span>{' '}
                  <strong>{extracted.companyName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Role:</span> <strong>{extracted.role}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Min Exp:</span>{' '}
                  <strong>{extracted.minYears}+ yrs</strong>
                </div>
                <div>
                  <span className="text-slate-500">Location:</span>{' '}
                  <strong>{extracted.location}</strong>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {extracted.skills.map((s) => (
                  <Badge key={s} variant="violet">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-4 lg:col-span-7">
          {!hasRun ? (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title="Ready to analyze an opportunity"
              description="Click 'Extract & Rank Matching Alumni' to discover the highest-relevance alumni for your target opening."
              action={
                <button
                  type="button"
                  onClick={() => runMatcher()}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Run Sample Match Now
                </button>
              }
            />
          ) : matches.length === 0 ? (
            <EmptyState
              title="No direct alumni matches found"
              description="Try adjusting the job description or explore the full Alumni Directory."
            />
          ) : (
            <>
              <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <p>
                  Showing <strong>{matches.length}</strong> ranked alumni using transparent
                  connection-relevance indicators (company, role, skills, experience, and opt-in
                  availability)—never an unexplained AI score or referral guarantee.
                </p>
              </div>

              {matches.map(({ alumni, company, relevanceScore, tier, reasons }) => (
                <Card key={alumni.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                        {alumni.avatarInitials}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/alumni/${alumni.id}`}
                            className="text-base font-bold text-slate-900 hover:text-violet-700"
                          >
                            {alumni.fullName}
                          </Link>
                          <Badge
                            variant={
                              tier === 'HIGH_RELEVANCE'
                                ? 'emerald'
                                : tier === 'STRONG_MATCH'
                                  ? 'blue'
                                  : 'neutral'
                            }
                          >
                            {relevanceScore}% Match Relevance
                          </Badge>
                        </div>
                        <p className="text-xs font-medium text-slate-600">
                          {alumni.currentDesignation} @ {company?.name || 'Industry'} · Batch{' '}
                          {alumni.graduationYear}
                        </p>
                        <ul className="mt-2.5 space-y-1 text-xs text-slate-700">
                          {reasons.map((r) => (
                            <li key={r} className="flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-violet-600" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2">
                      {alumni.openToReferrals && (
                        <button
                          type="button"
                          onClick={() => setReferralTarget(alumni)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Send className="h-3.5 w-3.5" /> Request Referral
                        </button>
                      )}
                      <Link
                        to={`/alumni/${alumni.id}`}
                        className="rounded-xl border border-slate-200 px-3.5 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View Journey
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </>
          )}
        </div>
      </div>

      <ReferralRequestModal
        open={Boolean(referralTarget)}
        alumni={referralTarget}
        company={companies.find((c) => c.id === referralTarget?.currentCompanyId)}
        onClose={() => setReferralTarget(null)}
      />
    </AppShell>
  );
}
