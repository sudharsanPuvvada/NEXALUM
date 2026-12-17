import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Activity,
  Building2,
  CheckCircle2,
  Download,
  Lock,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader, VerificationBadge } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { getAnalyticsDiagnostics } from '@/lib/analytics';
import { collegeOnboardSchema } from '@/types/validation';
import type { z } from 'zod';

type CollegeOnboardValues = z.infer<typeof collegeOnboardSchema>;

export function AdminDashboard() {
  const {
    currentUser,
    activeCollege,
    colleges,
    companies,
    scopedUsers,
    scopedJobs,
    scopedReferrals,
    scopedMentorships,
    scopedReports,
    scopedAuditLogs,
    verifyUserAccount,
    resolveReport,
    onboardCollege,
    setSuperAdminTenantScope,
  } = usePlatform();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<'OVERVIEW' | 'VERIFICATION' | 'REPORTS' | 'TELEMETRY' | 'TENANTS'>(
    'OVERVIEW'
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CollegeOnboardValues>({
    resolver: zodResolver(collegeOnboardSchema),
  });

  const analyticsDiag = getAnalyticsDiagnostics();

  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';

  const students = scopedUsers.filter((u) => u.role === 'STUDENT');
  const verifiedAlumni = scopedUsers.filter(
    (u) => u.role === 'ALUMNI' && u.verificationStatus === 'VERIFIED'
  );
  const pendingUsers = scopedUsers.filter((u) => u.verificationStatus === 'PENDING');

  const companyDistribution = useMemo(() => {
    return companies
      .map((c) => ({
        name: c.name,
        alumni: verifiedAlumni.filter((a) => a.currentCompanyId === c.id).length,
      }))
      .filter((d) => d.alumni > 0);
  }, [companies, verifiedAlumni]);

  const designationDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of verifiedAlumni) {
      const key = a.currentDesignation || 'Engineer';
      counts[key] = (counts[key] || 0) + 1;
    }
    return Object.entries(counts).map(([role, count]) => ({ role, count }));
  }, [verifiedAlumni]);

  if (!isAdmin) {
    return (
      <AppShell>
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title="Administrator Access Required"
          description="Only verified College Admins or Super Admins can inspect verification queues, moderation reports, and institutional analytics."
        />
      </AppShell>
    );
  }

  const exportCsv = () => {
    const rows = [
      ['FullName', 'Role', 'Department', 'GradYear', 'VerificationStatus', 'Company'],
      ...scopedUsers.map((u) => {
        const comp = companies.find((c) => c.id === u.currentCompanyId)?.name || '-';
        return [u.fullName, u.role, u.department, String(u.graduationYear), u.verificationStatus, comp];
      }),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeCollege?.slug || 'college'}-analytics.csv`;
    a.click();
    pushToast('CSV Exported', 'College directory & verification metrics downloaded.');
  };

  const handleOnboard = (values: CollegeOnboardValues) => {
    const res = onboardCollege({
      name: values.name,
      slug: values.slug,
      city: values.city,
      country: values.country,
      domains: values.domainsInput.split(',').map((d) => d.trim()),
      departments: values.departmentsInput.split(',').map((d) => d.trim()),
    });
    if (!res.ok) {
      pushToast('Failed to onboard college', res.error, 'error');
      return;
    }
    pushToast('Institution onboarded', values.name);
    reset();
  };

  return (
    <AppShell>
      <PageHeader
        badge={currentUser.role === 'SUPER_ADMIN' ? 'Super Admin Multi-Tenant Console' : 'College Admin Console'}
        title="Administration & Analytics"
        subtitle={`Active institutional scope: ${activeCollege?.name}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {currentUser.role === 'SUPER_ADMIN' && (
              <select
                value={activeCollege?.id || ''}
                onChange={(e) => setSuperAdminTenantScope(e.target.value)}
                className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-900"
              >
                {colleges.map((c) => (
                  <option key={c.id} value={c.id}>
                    Tenant: {c.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
        }
      />

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'OVERVIEW', label: 'Analytics Overview' },
            { id: 'VERIFICATION', label: `Verifications (${pendingUsers.length})` },
            { id: 'REPORTS', label: `Moderation (${scopedReports.filter((r) => r.status === 'OPEN').length})` },
            { id: 'TELEMETRY', label: 'Firebase & Vercel Telemetry' },
            ...(currentUser.role === 'SUPER_ADMIN'
              ? [{ id: 'TENANTS' as const, label: `Colleges (${colleges.length})` }]
              : []),
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'OVERVIEW' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Registered Students', val: students.length },
              { label: 'Verified Alumni', val: verifiedAlumni.length },
              { label: 'Companies Represented', val: companyDistribution.length },
              { label: 'Job Postings', val: scopedJobs.length },
              { label: 'Referrals & Mentorships', val: scopedReferrals.length + scopedMentorships.length },
            ].map((kpi) => (
              <Card key={kpi.label} className="p-5">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{kpi.val}</p>
              </Card>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-sm font-bold text-slate-900">Alumni Distribution by Company</h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={companyDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="alumni" fill="#6d28d9" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-sm font-bold text-slate-900">
                Verified Alumni by Designation
              </h2>
              <div className="mt-4 space-y-2.5">
                {designationDistribution.map((item) => (
                  <div
                    key={item.role}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-slate-800">{item.role}</span>
                    <Badge variant="violet">{item.count} alumni</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === 'VERIFICATION' && (
        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">
              Pending Graduation & Identity Verifications
            </h2>
            <div className="mt-4 space-y-3">
              {pendingUsers.length === 0 ? (
                <p className="text-xs text-slate-500">All institutional accounts are verified.</p>
              ) : (
                pendingUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">{u.fullName}</p>
                        <VerificationBadge status={u.verificationStatus} />
                      </div>
                      <p className="text-xs text-slate-600">
                        {u.role} · {u.department} · Batch {u.graduationYear} · Email Domain Verified:{' '}
                        {u.emailVerified ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          verifyUserAccount(u.id, 'VERIFIED', 'Approved by College Admin');
                          pushToast('Account verified', `${u.fullName} is now live.`);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          verifyUserAccount(u.id, 'REJECTED', 'Graduation record not matched.');
                          pushToast('Verification rejected', u.fullName, 'info');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">Immutable Audit Logs</h2>
            <div className="mt-4 space-y-2">
              {scopedAuditLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-900">
                    <span>
                      {log.action} · {log.actorName}
                    </span>
                    <span className="text-[11px] font-normal text-slate-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{log.details}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'REPORTS' && (
        <Card className="p-6">
          <h2 className="text-base font-bold text-slate-900">Reported Content & Moderation Queue</h2>
          <div className="mt-4 space-y-3">
            {scopedReports.length === 0 ? (
              <p className="text-xs text-slate-500">No abuse or expiration reports.</p>
            ) : (
              scopedReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={rep.status === 'OPEN' ? 'rose' : 'emerald'}>
                        {rep.status}
                      </Badge>
                      <span className="text-xs font-bold text-slate-900">
                        {rep.targetType} ({rep.targetId})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{rep.reason}</p>
                  </div>
                  {rep.status === 'OPEN' && (
                    <div className="flex gap-2">
                      {rep.targetType === 'JOB' && (
                        <button
                          type="button"
                          onClick={() => {
                            resolveReport(rep.id, 'RESOLVED', true);
                            pushToast('Listing closed & report resolved');
                          }}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Close Job & Resolve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          resolveReport(rep.id, 'DISMISSED', false);
                          pushToast('Report dismissed', undefined, 'info');
                        }}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {tab === 'TELEMETRY' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-violet-600" />
              <h2 className="text-base font-bold text-slate-900">
                Firebase & Vercel Analytics Status
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                <span className="font-semibold text-slate-700">Firebase Project ID</span>
                <Badge variant="emerald">{analyticsDiag.firebase.projectId}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                <span className="font-semibold text-slate-700">Firebase Measurement ID</span>
                <Badge variant="blue">{analyticsDiag.firebase.measurementId}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                <span className="font-semibold text-slate-700">Vercel Web Analytics</span>
                <Badge variant={analyticsDiag.vercel.enabled ? 'emerald' : 'neutral'}>
                  {analyticsDiag.vercel.enabled ? 'Active' : 'Disabled'}
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                <span className="font-semibold text-slate-700">Vercel Speed Insights</span>
                <Badge variant={analyticsDiag.vercel.speedInsightsEnabled ? 'emerald' : 'neutral'}>
                  {analyticsDiag.vercel.speedInsightsEnabled ? 'Active' : 'Disabled'}
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">
              Recent Privacy-Safe Event Stream (No PII)
            </h2>
            <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
              {analyticsDiag.recentEvents.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Navigate or trigger actions to inspect live telemetry dispatches.
                </p>
              ) : (
                analyticsDiag.recentEvents.map((ev) => (
                  <div key={ev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>{ev.event}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(ev.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {JSON.stringify(ev.properties)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {tab === 'TENANTS' && currentUser.role === 'SUPER_ADMIN' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="p-6 lg:col-span-7">
            <h2 className="text-base font-bold text-slate-900">Onboarded Institutions</h2>
            <div className="mt-4 space-y-3">
              {colleges.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-violet-600" />
                      <p className="text-sm font-bold text-slate-900">{c.name}</p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {c.city}, {c.country} · Domains: {c.domains.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSuperAdminTenantScope(c.id)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Inspect Tenant
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-violet-600" />
              <h2 className="text-base font-bold text-slate-900">Onboard New College</h2>
            </div>
            <form onSubmit={handleSubmit(handleOnboard)} className="mt-4 space-y-3">
              <input
                {...register('name')}
                placeholder="Institution Name"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              {errors.name && <p className="text-xs text-rose-600">{errors.name.message}</p>}
              <input
                {...register('slug')}
                placeholder="slug (e.g. stanford-demo)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  {...register('city')}
                  placeholder="City"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  {...register('country')}
                  placeholder="Country"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <input
                {...register('domainsInput')}
                placeholder="Email domains (comma-separated)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                {...register('departmentsInput')}
                placeholder="Departments (comma-separated)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                <ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> Onboard Institution
              </button>
            </form>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
