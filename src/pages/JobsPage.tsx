import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bookmark, Briefcase, MapPin, Plus, Search, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { jobPostingSchema } from '@/types/validation';
import type { z } from 'zod';

type PostJobValues = z.input<typeof jobPostingSchema>;

export function JobsPage() {
  const { scopedJobs, companies, scopedAlumni, savedJobIds, toggleSaveJob, createJobPosting } =
    usePlatform();
  const { pushToast } = useToast();

  const [query, setQuery] = useState('');
  const [workMode, setWorkMode] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'EXPIRED' | 'CLOSED'>('ACTIVE');
  const [onlySaved, setOnlySaved] = useState(false);
  const [postOpen, setPostOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PostJobValues>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      companyId: companies[0]?.id || '',
      workMode: 'HYBRID',
      experienceMin: 0,
      experienceMax: 3,
      applicationDeadline: '2027-03-31',
    },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedJobs.filter((job) => {
      const comp = companies.find((c) => c.id === job.companyId);
      if (q) {
        const hay = `${job.title} ${comp?.name || ''} ${job.location} ${job.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (workMode !== 'ALL' && job.workMode !== workMode) return false;
      if (statusFilter !== 'ALL' && job.status !== statusFilter) return false;
      if (onlySaved && !savedJobIds.includes(job.id)) return false;
      return true;
    });
  }, [scopedJobs, companies, query, workMode, statusFilter, onlySaved, savedJobIds]);

  const onPostJob = (values: PostJobValues) => {
    const res = createJobPosting({
      companyId: values.companyId,
      title: values.title,
      description: values.description,
      location: values.location,
      workMode: values.workMode,
      experienceMin: Number(values.experienceMin),
      experienceMax: Number(values.experienceMax),
      skills: values.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      externalUrl: values.externalUrl || undefined,
      applicationDeadline: values.applicationDeadline,
      isSampleData: false,
    });

    if (!res.ok) {
      pushToast('Cannot post job', res.error, 'error');
      return;
    }
    pushToast('Opportunity published', `${values.title} is now live in the campus hub.`);
    reset();
    setPostOpen(false);
  };

  return (
    <AppShell>
      <PageHeader
        badge="Job Opportunity Hub"
        title="Campus Job Board"
        subtitle="Alumni-posted openings and student-shared opportunities paired directly with company alumni."
        actions={
          <button
            type="button"
            onClick={() => setPostOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" /> Share / Post Job
          </button>
        }
      />

      <Card className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company, or skill..."
              className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm"
            />
          </div>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium md:col-span-2"
          >
            <option value="ALL">All Work Modes</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">Onsite</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium md:col-span-2"
          >
            <option value="ACTIVE">Active Only</option>
            <option value="ALL">All Statuses</option>
            <option value="EXPIRED">Expired</option>
            <option value="CLOSED">Closed</option>
          </select>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 md:col-span-3">
            <input
              type="checkbox"
              checked={onlySaved}
              onChange={(e) => setOnlySaved(e.target.checked)}
              className="accent-violet-600"
            />
            Saved Jobs ({savedJobIds.length})
          </label>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No matching job openings"
          description="Adjust your filters or share a new external opportunity with your campus."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => {
            const comp = companies.find((c) => c.id === job.companyId);
            const alumniCount = scopedAlumni.filter(
              (a) => a.currentCompanyId === job.companyId && a.openToReferrals
            ).length;
            const isSaved = savedJobIds.includes(job.id);

            return (
              <Card key={job.id} className="p-5 transition-colors hover:border-violet-200">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold text-white"
                      style={{ backgroundColor: comp?.accentColor || '#0f172a' }}
                    >
                      {comp?.shortCode || 'JOB'}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="text-base font-bold text-slate-900 hover:text-violet-700"
                        >
                          {job.title}
                        </Link>
                        <Badge
                          variant={
                            job.status === 'ACTIVE'
                              ? 'emerald'
                              : job.status === 'EXPIRED'
                                ? 'amber'
                                : 'neutral'
                          }
                        >
                          {job.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-600">
                        {comp?.name} ·{' '}
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {job.location}
                        </span>{' '}
                        · {job.workMode} · {job.experienceMin}–{job.experienceMax} yrs
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {job.skills.map((s) => (
                          <Badge key={s} variant="neutral">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaveJob(job.id)}
                        className={`rounded-xl border p-2 transition-colors ${
                          isSaved
                            ? 'border-violet-300 bg-violet-50 text-violet-700'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                        aria-label="Bookmark job"
                      >
                        <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                      <Link
                        to={`/jobs/${job.id}`}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        View & Referrals ({alumniCount})
                      </Link>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Deadline: {job.applicationDeadline}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Post Job Modal */}
      {postOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Share Job Opportunity</h2>
              <button
                type="button"
                onClick={() => setPostOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onPostJob)} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Company</label>
                  <select
                    {...register('companyId')}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Work Mode</label>
                  <select
                    {...register('workMode')}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="HYBRID">Hybrid</option>
                    <option value="REMOTE">Remote</option>
                    <option value="ONSITE">Onsite</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Role Title</label>
                <input
                  {...register('title')}
                  placeholder="Software Development Engineer I"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Location</label>
                  <input
                    {...register('location')}
                    placeholder="Bengaluru"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Min Exp (yrs)</label>
                  <input
                    type="number"
                    {...register('experienceMin')}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Deadline</label>
                  <input
                    type="date"
                    {...register('applicationDeadline')}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Required Skills (comma-separated)
                </label>
                <input
                  {...register('skillsInput')}
                  placeholder="Java, Spring Boot, AWS, PostgreSQL"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                {errors.skillsInput && (
                  <p className="mt-1 text-xs text-rose-600">{errors.skillsInput.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  External Job URL (optional)
                </label>
                <input
                  {...register('externalUrl')}
                  placeholder="https://careers.company.com/..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                {errors.externalUrl && (
                  <p className="mt-1 text-xs text-rose-600">{errors.externalUrl.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  {...register('description')}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPostOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Publish Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
