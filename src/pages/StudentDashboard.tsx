import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader, VerificationBadge } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';

export function StudentDashboard() {
  const {
    currentUser,
    companies,
    scopedAlumni,
    scopedJobs,
    scopedReferrals,
    scopedMentorships,
    savedJobIds,
  } = usePlatform();

  if (!currentUser) return null;

  const myReferrals = scopedReferrals.filter((r) => r.studentId === currentUser.id);
  const myMentorships = scopedMentorships.filter((m) => m.studentId === currentUser.id);
  const savedJobs = scopedJobs.filter((j) => savedJobIds.includes(j.id));

  const completionChecks = [
    Boolean(currentUser.headline),
    currentUser.skills.length >= 3,
    Boolean(currentUser.resumeFileName),
    Boolean(currentUser.preferredRoles && currentUser.preferredRoles.length > 0),
  ];
  const completionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  // Recommended alumni matching student skills
  const recommendedAlumni = scopedAlumni
    .filter((a) => a.openToReferrals)
    .map((a) => ({
      alumni: a,
      company: companies.find((c) => c.id === a.currentCompanyId),
      overlap: a.skills.filter((s) => currentUser.skills.includes(s)).length,
    }))
    .sort((x, y) => y.overlap - x.overlap)
    .slice(0, 3);

  return (
    <AppShell>
      <PageHeader
        badge="Student Workspace"
        title={`Welcome back, ${currentUser.fullName.replace(/\s*\(.*?\)/, '')}`}
        subtitle={`${currentUser.degree} ${currentUser.department} · Class of ${currentUser.graduationYear}`}
        actions={
          <div className="flex items-center gap-2">
            <VerificationBadge status={currentUser.verificationStatus} />
            <Link
              to="/matcher"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Sparkles className="h-4 w-4" />
              Match a Job Description
            </Link>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Profile Readiness</span>
            <Users className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{completionPct}%</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-violet-600"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Referrals</span>
            <Send className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{myReferrals.length}</p>
          <Link to="/referrals" className="mt-1 inline-block text-xs font-medium text-blue-600">
            Track status →
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Saved Jobs</span>
            <Bookmark className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{savedJobs.length}</p>
          <Link to="/jobs" className="mt-1 inline-block text-xs font-medium text-blue-600">
            Browse hub →
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Mentorship Sessions</span>
            <Calendar className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{myMentorships.length}</p>
          <Link to="/mentorship" className="mt-1 inline-block text-xs font-medium text-blue-600">
            Find mentors →
          </Link>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Referral Tracker */}
        <Card className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Referral Requests</h2>
            <Link to="/referrals" className="text-xs font-semibold text-violet-700 hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {myReferrals.length === 0 ? (
              <EmptyState
                icon={<Send className="h-5 w-5" />}
                title="No referral requests yet"
                description="Explore companies or run the Opportunity Matcher to find relevant alumni."
                action={
                  <Link
                    to="/companies"
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Browse Companies
                  </Link>
                }
              />
            ) : (
              myReferrals.map((ref) => {
                const alum = scopedAlumni.find((a) => a.id === ref.alumniId);
                const comp = companies.find((c) => c.id === ref.companyId);
                return (
                  <div
                    key={ref.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{ref.targetRole}</p>
                      <p className="text-xs text-slate-600">
                        {comp?.name} · Reviewer: {alum?.fullName || 'Verified Alumni'}
                      </p>
                      {ref.alumniNote && (
                        <p className="mt-1 text-xs italic text-slate-500">"{ref.alumniNote}"</p>
                      )}
                    </div>
                    <Badge
                      variant={
                        ref.status === 'ACCEPTED' || ref.status === 'REFERRED'
                          ? 'emerald'
                          : ref.status === 'DECLINED'
                            ? 'rose'
                            : 'amber'
                      }
                    >
                      {ref.status}
                    </Badge>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Recommended Alumni */}
        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Alumni Aligned With Your Skills</h2>
            <Link to="/alumni" className="text-xs font-semibold text-violet-700 hover:underline">
              Directory
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recommendedAlumni.map(({ alumni, company, overlap }) => (
              <Link
                key={alumni.id}
                to={`/alumni/${alumni.id}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5 transition-colors hover:border-violet-200 hover:bg-violet-50/30"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                    {alumni.avatarInitials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{alumni.fullName}</p>
                    <p className="text-xs text-slate-600">
                      {alumni.currentDesignation} @ {company?.name}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-violet-700">
                      {overlap} matching skills · Open to referrals
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
            <Link
              to="/companies"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Building2 className="h-3.5 w-3.5" /> Companies
            </Link>
            <Link
              to="/jobs"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Briefcase className="h-3.5 w-3.5" /> Job Board
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
