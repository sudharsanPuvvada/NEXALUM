import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ExternalLink, Flag, Info, Send } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState } from '@/components/ui';
import { ReferralRequestModal } from '@/components/ReferralRequestModal';
import { rankAlumniForOpportunity } from '@/modules/matcher/matchingEngine';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { trackEvent } from '@/lib/analytics';
import type { UserProfile } from '@/types/domain';

export function JobDetailPage() {
  const { jobId } = useParams();
  const { scopedJobs, companies, scopedAlumni, savedJobIds, toggleSaveJob, reportEntity } =
    usePlatform();
  const { pushToast } = useToast();
  const [referralAlumni, setReferralAlumni] = useState<UserProfile | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const job = scopedJobs.find((j) => j.id === jobId);
  const company = companies.find((c) => c.id === job?.companyId);

  useEffect(() => {
    if (job) {
      void trackEvent('job_viewed', { jobId: job.id, companyId: job.companyId });
    }
  }, [job]);

  const rankedMatches = useMemo(() => {
    if (!job) return [];
    return rankAlumniForOpportunity(
      {
        companyName: company?.name || '',
        matchedCompanyId: job.companyId,
        role: job.title,
        skills: job.skills,
        minYears: job.experienceMin,
        location: job.location,
        mode: 'deterministic',
      },
      scopedAlumni,
      companies
    );
  }, [job, company, scopedAlumni, companies]);

  if (!job) {
    return (
      <AppShell>
        <EmptyState
          title="Job posting not found"
          description="This opportunity may have been removed or belongs to another institution."
          action={
            <Link to="/jobs" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
              Back to Job Board
            </Link>
          }
        />
      </AppShell>
    );
  }

  const isSaved = savedJobIds.includes(job.id);

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim().length < 10) {
      pushToast('Provide at least 10 characters', undefined, 'error');
      return;
    }
    reportEntity('JOB', job.id, reportReason);
    setReportOpen(false);
    setReportReason('');
    pushToast('Posting reported', 'Moderators will review this listing.');
  };

  return (
    <AppShell>
      <Link to="/jobs" className="text-xs font-semibold text-violet-700 hover:underline">
        ← Back to Job Board
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={job.status === 'ACTIVE' ? 'emerald' : 'amber'}>{job.status}</Badge>
                  <Badge variant="blue">{job.workMode}</Badge>
                </div>
                <h1 className="font-display mt-3 text-2xl font-bold text-slate-900">
                  {job.title}
                </h1>
                <Link
                  to={`/companies/${job.companyId}`}
                  className="mt-1 inline-block text-sm font-semibold text-violet-700 hover:underline"
                >
                  {company?.name} · {job.location}
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaveJob(job.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    isSaved
                      ? 'border-violet-300 bg-violet-50 text-violet-700'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen((v) => !v)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:text-rose-600"
                  title="Report listing"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>
            </div>

            {reportOpen && (
              <form
                onSubmit={handleReport}
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4"
              >
                <textarea
                  rows={2}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Why are you reporting this job (expired, spam, misleading)?"
                  className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
                />
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="text-xs text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <h2 className="text-xs font-bold text-slate-500 uppercase">Role Description</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{job.description}</p>
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-500 uppercase">Required Skills</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {job.skills.map((s) => (
                    <Badge key={s} variant="violet">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span>
                  Experience: {job.experienceMin}–{job.experienceMax} years · Deadline:{' '}
                  <strong>{job.applicationDeadline}</strong>
                </span>
                {job.externalUrl && (
                  <a
                    href={job.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline"
                  >
                    Official Application Link <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Ranked Relevant Alumni with Referral Readiness Indicator */}
        <div className="lg:col-span-5">
          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">
              Relevant Alumni at {company?.name}
            </h2>
            <div className="mt-2 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" />
              <span>
                Ranked by transparent connection-relevance signals (company match, skills,
                experience, and opt-in availability) — not a probability of receiving a referral.
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {rankedMatches.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No verified alumni currently listed for this company.
                </p>
              ) : (
                rankedMatches.map(({ alumni, relevanceScore, tier, reasons }) => (
                  <div
                    key={alumni.id}
                    className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-violet-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/alumni/${alumni.id}`}
                          className="text-sm font-bold text-slate-900 hover:text-violet-700"
                        >
                          {alumni.fullName}
                        </Link>
                        <p className="text-xs text-slate-600">{alumni.currentDesignation}</p>
                      </div>
                      <Badge variant={tier === 'HIGH_RELEVANCE' ? 'emerald' : 'blue'}>
                        {relevanceScore}% Relevance
                      </Badge>
                    </div>
                    <ul className="mt-2 space-y-0.5 text-[11px] text-slate-600">
                      {reasons.slice(0, 3).map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                    <div className="mt-3 flex justify-end gap-2">
                      <Link
                        to={`/alumni/${alumni.id}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Profile
                      </Link>
                      {alumni.openToReferrals && job.status === 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() => setReferralAlumni(alumni)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Send className="h-3 w-3" /> Request Referral
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <ReferralRequestModal
        open={Boolean(referralAlumni)}
        alumni={referralAlumni}
        company={company}
        job={job}
        onClose={() => setReferralAlumni(null)}
      />
    </AppShell>
  );
}
