import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, Search, Send, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';

export function CompaniesPage() {
  const { companies, scopedAlumni, scopedJobs } = usePlatform();
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('ALL');
  const [onlyOpenReferrals, setOnlyOpenReferrals] = useState(false);

  const industries = useMemo(
    () => ['ALL', ...Array.from(new Set(companies.map((c) => c.industry)))],
    [companies]
  );

  const enriched = useMemo(() => {
    return companies
      .map((company) => {
        const alumni = scopedAlumni.filter((a) => a.currentCompanyId === company.id);
        const referralContacts = alumni.filter((a) => a.openToReferrals).length;
        const mentors = alumni.filter((a) => a.openToMentorship).length;
        const activeJobs = scopedJobs.filter(
          (j) => j.companyId === company.id && j.status === 'ACTIVE'
        ).length;
        return { company, alumni, referralContacts, mentors, activeJobs };
      })
      .filter((item) => {
        if (
          query &&
          !`${item.company.name} ${item.company.industry} ${item.company.headquarters}`
            .toLowerCase()
            .includes(query.toLowerCase())
        ) {
          return false;
        }
        if (industry !== 'ALL' && item.company.industry !== industry) return false;
        if (onlyOpenReferrals && item.referralContacts === 0) return false;
        return true;
      });
  }, [companies, scopedAlumni, scopedJobs, query, industry, onlyOpenReferrals]);

  return (
    <AppShell>
      <PageHeader
        badge="Flagship Company Intelligence"
        title="Company Directory"
        subtitle="Explore verified campus alumni organized by employer, designation, and referral readiness."
      />

      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies (e.g. Amazon, Microsoft, Stripe)..."
              className="w-full rounded-xl border border-slate-200 py-2 pr-4 pl-10 text-sm focus:border-violet-500 focus:outline-hidden"
            />
          </div>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          >
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind === 'ALL' ? 'All Industries' : ind}
              </option>
            ))}
          </select>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={onlyOpenReferrals}
              onChange={(e) => setOnlyOpenReferrals(e.target.checked)}
              className="rounded-sm accent-violet-600"
            />
            Open to Referrals Only
          </label>
        </div>
      </Card>

      {enriched.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No matching companies"
          description="Try clearing your search query or industry filter."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {enriched.map(({ company, alumni, referralContacts, mentors, activeJobs }) => (
            <Link key={company.id} to={`/companies/${company.id}`} className="group">
              <Card className="flex h-full flex-col justify-between p-6 transition-all group-hover:-translate-y-0.5 group-hover:border-violet-300 group-hover:shadow-md">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-extrabold text-white shadow-xs"
                        style={{ backgroundColor: company.accentColor }}
                      >
                        {company.shortCode}
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 group-hover:text-violet-700">
                          {company.name}
                        </h2>
                        <p className="text-xs text-slate-500">{company.industry}</p>
                      </div>
                    </div>
                    {referralContacts > 0 && (
                      <Badge variant="emerald">{referralContacts} Referrers</Badge>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {company.description}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
                  <div className="rounded-xl bg-slate-50 p-2">
                    <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-900">
                      <Users className="h-3.5 w-3.5 text-violet-600" />
                      {alumni.length}
                    </div>
                    <p className="text-[10px] text-slate-500">Alumni</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2">
                    <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-900">
                      <Send className="h-3.5 w-3.5 text-emerald-600" />
                      {mentors}
                    </div>
                    <p className="text-[10px] text-slate-500">Mentors</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2">
                    <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-900">
                      <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                      {activeJobs}
                    </div>
                    <p className="text-[10px] text-slate-500">Active Jobs</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
