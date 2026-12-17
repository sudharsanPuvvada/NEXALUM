import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Briefcase, ExternalLink, Send, ShieldCheck, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState } from '@/components/ui';
import { ReferralRequestModal } from '@/components/ReferralRequestModal';
import { usePlatform } from '@/store/platformStore';
import { trackEvent } from '@/lib/analytics';
import type { UserProfile } from '@/types/domain';

export function CompanyDetailPage() {
  const { companyId } = useParams();
  const { companies, scopedAlumni, scopedJobs } = usePlatform();
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState('');
  const [gradYearFilter, setGradYearFilter] = useState('ALL');
  const [referralTarget, setReferralTarget] = useState<UserProfile | null>(null);

  const company = companies.find((c) => c.id === companyId);

  useEffect(() => {
    if (company) {
      void trackEvent('company_viewed', { companyId: company.id, companyName: company.name });
    }
  }, [company]);

  const companyAlumni = useMemo(
    () => scopedAlumni.filter((a) => a.currentCompanyId === companyId),
    [scopedAlumni, companyId]
  );

  const companyJobs = useMemo(
    () => scopedJobs.filter((j) => j.companyId === companyId && j.status === 'ACTIVE'),
    [scopedJobs, companyId]
  );

  const designations = useMemo(
    () => ['ALL', ...Array.from(new Set(companyAlumni.map((a) => a.currentDesignation || 'Engineer')))],
    [companyAlumni]
  );

  const gradYears = useMemo(
    () => ['ALL', ...Array.from(new Set(companyAlumni.map((a) => String(a.graduationYear)))).sort()],
    [companyAlumni]
  );

  const filteredAlumni = useMemo(() => {
    return companyAlumni.filter((a) => {
      if (roleFilter !== 'ALL' && a.currentDesignation !== roleFilter) return false;
      if (gradYearFilter !== 'ALL' && String(a.graduationYear) !== gradYearFilter) return false;
      if (
        skillFilter &&
        !a.skills.some((s) => s.toLowerCase().includes(skillFilter.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [companyAlumni, roleFilter, gradYearFilter, skillFilter]);

  const groupedByDept = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of companyAlumni) {
      map[a.department] = (map[a.department] || 0) + 1;
    }
    return Object.entries(map);
  }, [companyAlumni]);

  const groupedBySeniority = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of companyAlumni) {
      const label = a.seniorityLevel || 'MID';
      map[label] = (map[label] || 0) + 1;
    }
    return Object.entries(map);
  }, [companyAlumni]);

  if (!company) {
    return (
      <AppShell>
        <EmptyState
          title="Company not found"
          description="Return to the company directory to browse verified campus employers."
          action={
            <Link to="/companies" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
              Back to Directory
            </Link>
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Link to="/companies" className="text-xs font-semibold text-violet-700 hover:underline">
        ← All Companies
      </Link>

      {/* Intelligence Header */}
      <Card className="mt-3 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white shadow-sm"
              style={{ backgroundColor: company.accentColor }}
            >
              {company.shortCode}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {company.name}
                </h1>
                <Badge variant="violet">{company.industry}</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600">{company.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span>HQ: {company.headquarters}</span>
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                >
                  Careers Portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xl font-extrabold text-slate-900">{companyAlumni.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Verified Alumni</p>
            </div>
            <div className="rounded-xl bg-emerald-50 px-4 py-3">
              <p className="text-xl font-extrabold text-emerald-700">
                {companyAlumni.filter((a) => a.openToReferrals).length}
              </p>
              <p className="text-[11px] font-medium text-emerald-700">Open Referrers</p>
            </div>
            <div className="rounded-xl bg-blue-50 px-4 py-3">
              <p className="text-xl font-extrabold text-blue-700">{companyJobs.length}</p>
              <p className="text-[11px] font-medium text-blue-700">Active Jobs</p>
            </div>
          </div>
        </div>

        {/* Breakdown Pills */}
        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">By Department</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {groupedByDept.map(([dept, count]) => (
                <Badge key={dept} variant="neutral">
                  {dept}: {count}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">By Seniority Level</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {groupedBySeniority.map(([lvl, count]) => (
                <Badge key={lvl} variant="blue">
                  {lvl.replace('_', ' ')}: {count}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Filters + Alumni List */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
              >
                {designations.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Designations' : d}
                  </option>
                ))}
              </select>
              <input
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter by skill (e.g. AWS, Java)..."
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <select
                value={gradYearFilter}
                onChange={(e) => setGradYearFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
              >
                {gradYears.map((y) => (
                  <option key={y} value={y}>
                    {y === 'ALL' ? 'All Graduation Years' : `Class of ${y}`}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {filteredAlumni.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No alumni match those filters"
              description="Adjust your role, skill, or graduation year filter."
            />
          ) : (
            <div className="space-y-3">
              {filteredAlumni.map((alum) => (
                <Card key={alum.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                        {alum.avatarInitials}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/alumni/${alum.id}`}
                            className="text-base font-bold text-slate-900 hover:text-violet-700"
                          >
                            {alum.fullName}
                          </Link>
                          <ShieldCheck className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="text-xs font-medium text-slate-700">
                          {alum.currentDesignation} · {alum.department} · Batch {alum.graduationYear}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {alum.skills.slice(0, 5).map((s) => (
                            <Badge key={s} variant="neutral">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Link
                        to={`/alumni/${alum.id}`}
                        className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Career Journey
                      </Link>
                      {alum.openToReferrals && (
                        <button
                          type="button"
                          onClick={() => setReferralTarget(alum)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Send className="h-3.5 w-3.5" /> Request Referral
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Active Company Jobs */}
        <div className="lg:col-span-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-violet-600" />
              <h2 className="text-sm font-bold text-slate-900">Active Openings at {company.name}</h2>
            </div>
            <div className="mt-4 space-y-3">
              {companyJobs.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No active campus-posted jobs right now. Use the{' '}
                  <Link to="/matcher" className="font-semibold text-violet-700 underline">
                    Opportunity Matcher
                  </Link>{' '}
                  for external roles!
                </p>
              ) : (
                companyJobs.map((job) => (
                  <Link
                    key={job.id}
                    to={`/jobs/${job.id}`}
                    className="block rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 hover:border-violet-200"
                  >
                    <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      {job.location} · {job.workMode}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-violet-700">
                      Deadline: {job.applicationDeadline}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <ReferralRequestModal
        open={Boolean(referralTarget)}
        alumni={referralTarget}
        company={company}
        onClose={() => setReferralTarget(null)}
      />
    </AppShell>
  );
}
