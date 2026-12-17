import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search, Send, ShieldCheck, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { trackEvent } from '@/lib/analytics';

const PAGE_SIZE = 6;

export function AlumniDirectoryPage() {
  const { scopedAlumni, companies } = usePlatform();
  const [query, setQuery] = useState('');
  const [companyId, setCompanyId] = useState('ALL');
  const [department, setDepartment] = useState('ALL');
  const [gradYear, setGradYear] = useState('ALL');
  const [onlyReferrals, setOnlyReferrals] = useState(false);
  const [onlyMentorship, setOnlyMentorship] = useState(false);
  const [sortBy, setSortBy] = useState<'EXPERIENCE' | 'RECENT_GRAD' | 'NAME'>('EXPERIENCE');
  const [page, setPage] = useState(1);

  const departments = useMemo(
    () => ['ALL', ...Array.from(new Set(scopedAlumni.map((a) => a.department)))],
    [scopedAlumni]
  );
  const gradYears = useMemo(
    () => ['ALL', ...Array.from(new Set(scopedAlumni.map((a) => String(a.graduationYear)))).sort()],
    [scopedAlumni]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = scopedAlumni.filter((alum) => {
      const comp = companies.find((c) => c.id === alum.currentCompanyId);
      if (q) {
        const hay = `${alum.fullName} ${alum.currentDesignation || ''} ${comp?.name || ''} ${
          alum.location || ''
        } ${alum.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (companyId !== 'ALL' && alum.currentCompanyId !== companyId) return false;
      if (department !== 'ALL' && alum.department !== department) return false;
      if (gradYear !== 'ALL' && String(alum.graduationYear) !== gradYear) return false;
      if (onlyReferrals && !alum.openToReferrals) return false;
      if (onlyMentorship && !alum.openToMentorship) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'EXPERIENCE') return (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0);
      if (sortBy === 'RECENT_GRAD') return b.graduationYear - a.graduationYear;
      return a.fullName.localeCompare(b.fullName);
    });
  }, [
    scopedAlumni,
    companies,
    query,
    companyId,
    department,
    gradYear,
    onlyReferrals,
    onlyMentorship,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AppShell>
      <PageHeader
        badge="College-Scoped Verified Directory"
        title="Alumni Discovery"
        subtitle="Only verified, discoverable alumni from your institution appear here. Private contact details stay hidden unless explicitly permitted."
      />

      <Card className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
                if (e.target.value.length >= 3) {
                  void trackEvent('alumni_searched', { queryLength: e.target.value.length });
                }
              }}
              placeholder="Search name, role, skill, location..."
              className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm"
            />
          </div>

          <select
            value={companyId}
            onChange={(e) => {
              setCompanyId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium md:col-span-2"
          >
            <option value="ALL">All Companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium md:col-span-2"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === 'ALL' ? 'All Departments' : d}
              </option>
            ))}
          </select>

          <select
            value={gradYear}
            onChange={(e) => {
              setGradYear(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium md:col-span-2"
          >
            {gradYears.map((y) => (
              <option key={y} value={y}>
                {y === 'ALL' ? 'Any Batch' : `Batch ${y}`}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium md:col-span-2"
          >
            <option value="EXPERIENCE">Sort: Most Experienced</option>
            <option value="RECENT_GRAD">Sort: Recent Grad</option>
            <option value="NAME">Sort: Name (A–Z)</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={onlyReferrals}
                onChange={(e) => {
                  setOnlyReferrals(e.target.checked);
                  setPage(1);
                }}
                className="accent-violet-600"
              />
              Open to Referrals
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={onlyMentorship}
                onChange={(e) => {
                  setOnlyMentorship(e.target.checked);
                  setPage(1);
                }}
                className="accent-violet-600"
              />
              Available for Mentorship
            </label>
          </div>
          <span className="text-xs text-slate-500">
            Showing {paginated.length} of {filtered.length} verified alumni
          </span>
        </div>
      </Card>

      {paginated.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No alumni found"
          description="Try broadening your company, skill, or availability filters."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {paginated.map((alum) => {
              const comp = companies.find((c) => c.id === alum.currentCompanyId);
              return (
                <Card key={alum.id} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                          {alum.avatarInitials}
                        </div>
                        <div>
                          <Link
                            to={`/alumni/${alum.id}`}
                            className="flex items-center gap-1 text-sm font-bold text-slate-900 hover:text-violet-700"
                          >
                            {alum.fullName}
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          </Link>
                          <p className="text-xs font-medium text-slate-600">
                            {alum.currentDesignation} @ {comp?.name || 'Industry'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs text-slate-500">
                      {alum.department} · Batch {alum.graduationYear} · {alum.yearsOfExperience}{' '}
                      yrs exp · {alum.location}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {alum.skills.slice(0, 4).map((s) => (
                        <Badge key={s} variant="neutral">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex gap-1.5">
                      {alum.openToReferrals && (
                        <Badge variant="emerald">
                          <Send className="h-3 w-3" /> Referrals
                        </Badge>
                      )}
                      {alum.openToMentorship && (
                        <Badge variant="blue">
                          <Calendar className="h-3 w-3" /> Mentor
                        </Badge>
                      )}
                    </div>
                    <Link
                      to={`/alumni/${alum.id}`}
                      className="text-xs font-semibold text-violet-700 hover:underline"
                    >
                      View Profile →
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
