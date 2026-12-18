import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  MessageSquareText,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/AppShell';
import { usePlatform } from '@/store/platformStore';

const activeReferralStatuses = new Set(['PENDING', 'ACCEPTED', 'REFERRED']);

function formattedDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(
    parseDate(value)
  );
}

function parseDate(value: string) {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
}

function relativeDate(value: string) {
  const days = Math.max(0, Math.ceil((parseDate(value).getTime() - Date.now()) / 86_400_000));
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `${days} days left`;
}

export function StudentDashboard() {
  const {
    currentUser,
    companies,
    scopedJobs,
    scopedReferrals,
    scopedMentorships,
    scopedConversations,
    myNotifications,
    savedJobIds,
  } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  if (!currentUser) return null;

  const name = currentUser.fullName.replace(/\s*\(.*?\)/, '').split(' ')[0];
  const searchTerm = (searchParams.get('q') || '').trim().toLowerCase();
  const myReferrals = scopedReferrals.filter((item) => item.studentId === currentUser.id);
  const myMentorships = scopedMentorships.filter((item) => item.studentId === currentUser.id);
  const savedJobs = scopedJobs.filter((job) => savedJobIds.includes(job.id));
  const activeReferrals = myReferrals.filter((item) => activeReferralStatuses.has(item.status));
  const unreadMessages = scopedConversations.filter((item) =>
    item.unreadBy.includes(currentUser.id)
  ).length;

  const profileChecks = [
    Boolean(currentUser.headline),
    currentUser.skills.length >= 3,
    Boolean(currentUser.resumeFileName),
    Boolean(currentUser.preferredRoles?.length),
    Boolean(currentUser.bio),
  ];
  const profileCompletion = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  const jobMatches = (job: (typeof scopedJobs)[number]) => {
    const company = companies.find((item) => item.id === job.companyId);
    const matchingSkills = job.skills.filter((skill) => currentUser.skills.includes(skill)).length;
    return {
      job,
      company,
      matchingSkills,
      matchPercent: job.skills.length
        ? Math.round((matchingSkills / job.skills.length) * 100)
        : 0,
    };
  };
  const activeJobs = scopedJobs
    .filter(
      (job) =>
        job.status === 'ACTIVE' &&
        parseDate(job.applicationDeadline).getTime() >= Date.now()
    )
    .map(jobMatches);
  const filteredJobs = activeJobs
    .filter(({ job, company }) =>
      searchTerm
        ? `${job.title} ${job.description} ${job.skills.join(' ')} ${company?.name ?? ''}`
            .toLowerCase()
            .includes(searchTerm)
        : true
    )
    .sort((a, b) => b.matchPercent - a.matchPercent);

  const activityItems = [
    ...myNotifications.map((notification) => ({
      id: notification.id,
      title: notification.title,
      detail: notification.body,
      date: notification.createdAt,
      status: notification.isRead ? 'Read' : 'New',
      to: notification.linkUrl,
      kind: notification.eventType,
    })),
    ...myReferrals.map((referral) => ({
      id: referral.id,
      title: `Referral ${referral.status.toLowerCase()}`,
      detail: referral.targetRole,
      date: referral.updatedAt,
      status: referral.status,
      to: '/referrals',
      kind: 'REFERRAL',
    })),
  ]
    .filter((activity) =>
      searchTerm
        ? `${activity.title} ${activity.detail} ${activity.kind}`.toLowerCase().includes(searchTerm)
        : true
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const upcomingTasks = [...activeJobs]
    .sort(
      (a, b) =>
        parseDate(a.job.applicationDeadline).getTime() -
        parseDate(b.job.applicationDeadline).getTime()
    )
    .slice(0, 4)
    .map(({ job, company, matchPercent }) => {
      const referral = myReferrals.find((item) => item.jobId === job.id);
      return {
        job,
        company,
        matchPercent,
        referral,
        daysLeft: Math.ceil(
          (parseDate(job.applicationDeadline).getTime() - Date.now()) / 86_400_000
        ),
      };
    });

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const chartData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(monthStart.getFullYear(), monthStart.getMonth() - 5 + index, 1);
    const sameMonth = (value: string) => {
      const eventDate = new Date(value);
      return (
        eventDate.getFullYear() === date.getFullYear() &&
        eventDate.getMonth() === date.getMonth()
      );
    };
    return {
      month: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date),
      referrals: myReferrals.filter((item) => sameMonth(item.createdAt)).length,
      mentorships: myMentorships.filter((item) => sameMonth(item.createdAt)).length,
    };
  });

  const showResultsMessage = Boolean(searchTerm);

  return (
    <AppShell>
      <section className="relative mb-6 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#182b61] via-[#273e83] to-[#4165c4] p-6 text-white shadow-lg shadow-indigo-950/10 sm:p-8">
        <div className="pointer-events-none absolute -top-20 right-12 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -top-8 right-24 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 -bottom-36 h-72 w-72 rounded-full bg-blue-300/10 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-indigo-100">
              <Sparkles className="h-3.5 w-3.5" />
              Your career workspace
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-[30px]">
              Good to see you, {name}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100/85">
              Pick up where you left off. Your next opportunity could be one conversation away.
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
            <p className="text-xs font-medium text-indigo-100/80">
              {new Intl.DateTimeFormat(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              }).format(new Date())}
            </p>
            <Link
              to="/matcher"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <Sparkles className="h-4 w-4" />
              Find my next role
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {showResultsMessage && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
          <span>
            Showing dashboard matches for <strong>“{searchParams.get('q')}”</strong>
          </span>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="font-semibold text-indigo-700 hover:text-indigo-950"
          >
            Clear search
          </button>
        </div>
      )}

      <section aria-label="Account overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Applications in progress</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Send className="h-[18px] w-[18px]" />
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-[30px] leading-none font-bold tracking-tight text-slate-900">
              {activeReferrals.length}
            </p>
            <Link to="/referrals" className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">
              View tracker <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">Referral requests being reviewed</p>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Saved opportunities</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Bookmark className="h-[18px] w-[18px]" />
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-[30px] leading-none font-bold tracking-tight text-slate-900">
              {savedJobs.length}
            </p>
            <Link to="/jobs" className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">
              Browse roles <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">Roles bookmarked for later</p>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Profile strength</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-[18px] w-[18px]" />
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-[30px] leading-none font-bold tracking-tight text-slate-900">
              {profileCompletion}%
            </p>
            <Link to="/settings#profile" className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">
              Complete profile <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Open opportunities</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <BriefcaseBusiness className="h-[18px] w-[18px]" />
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-[30px] leading-none font-bold tracking-tight text-slate-900">
              {activeJobs.length}
            </p>
            <Link to="/jobs" className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">
              Explore all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">Across your alumni network</p>
        </article>
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-12">
        <article
          id="analytics"
          className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6 xl:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-slate-900">Your network activity</p>
              <p className="mt-1 text-xs text-slate-500">
                Referral and mentorship requests over the last six months
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              Last 6 months
            </span>
          </div>
          <div className="mt-5 h-[225px] w-full" aria-label="Referral and mentorship activity chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="referralFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="mentorshipFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#eef0f5" strokeDasharray="3 4" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  dy={10}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 24px rgba(15, 23, 42, .08)',
                    fontSize: 11,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="referrals"
                  name="Referrals"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#referralFill)"
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="mentorships"
                  name="Mentorships"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#mentorshipFill)"
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center gap-5 border-t border-slate-100 pt-4 text-[10px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500" /> Referrals ({myReferrals.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Mentorships ({myMentorships.length})
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-slate-400">
              <Users className="h-3.5 w-3.5" />
              {unreadMessages} unread messages
            </span>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Recent activity</p>
              <p className="mt-1 text-xs text-slate-500">Updates from your career network</p>
            </div>
            <Link to="/notifications" className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">
              View all
            </Link>
          </div>
          {activityItems.length ? (
            <div className="mt-5 space-y-0.5">
              {activityItems.map((activity, index) => (
                <Link
                  key={activity.id}
                  to={activity.to}
                  className="group flex gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50"
                >
                  <span className="relative flex w-8 shrink-0 justify-center">
                    <span className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                      {activity.kind === 'MESSAGE' ? (
                        <MessageSquareText className="h-3.5 w-3.5" />
                      ) : activity.kind === 'REFERRAL' ? (
                        <Send className="h-3.5 w-3.5" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                    </span>
                    {index < activityItems.length - 1 && (
                      <span className="absolute top-9 bottom-[-8px] w-px bg-slate-100" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-xs font-semibold text-slate-800 group-hover:text-indigo-700">
                        {activity.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-slate-400">
                        {formattedDate(activity.date)}
                      </span>
                    </span>
                    <span className="mt-1 line-clamp-1 block text-[11px] text-slate-500">
                      {activity.detail}
                    </span>
                    <span className="mt-1.5 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-500">
                      {activity.status}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-slate-200 px-4 py-9 text-center">
              <Clock3 className="mx-auto h-5 w-5 text-slate-300" />
              <p className="mt-2 text-xs font-semibold text-slate-600">Nothing to show yet</p>
              <p className="mt-1 text-[11px] text-slate-400">New network activity will appear here.</p>
            </div>
          )}
        </article>
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-12">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Recommended opportunities</p>
              <p className="mt-1 text-xs text-slate-500">Roles that align with your skills and interests</p>
            </div>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Browse all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {filteredJobs.length ? (
            <div className="mt-4 grid gap-3">
              {filteredJobs.slice(0, 3).map(({ job, company, matchPercent, matchingSkills }) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="group rounded-xl border border-slate-100 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-bold text-white"
                        style={{ backgroundColor: company?.accentColor || '#4f46e5' }}
                      >
                        {company?.shortCode || 'JOB'}
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                          {job.title}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-slate-500">
                          {company?.name || 'Company'} · {job.workMode.toLowerCase()}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 text-[10px] text-slate-400">
                          <MapPin className="h-3 w-3" /> {job.location}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                      <Sparkles className="h-3 w-3" /> {matchPercent}% skills match
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-[10px] text-slate-500">
                      {matchingSkills} of {job.skills.length} matching skills
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      Apply by {formattedDate(job.applicationDeadline)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
              <BriefcaseBusiness className="mx-auto h-5 w-5 text-slate-300" />
              <p className="mt-2 text-xs font-semibold text-slate-600">
                {searchTerm ? 'No matching opportunities' : 'No open roles right now'}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {searchTerm ? 'Try another search term.' : 'Check back soon for new openings from your network.'}
              </p>
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Upcoming deadlines</p>
              <p className="mt-1 text-xs text-slate-500">Keep your next steps on track</p>
            </div>
            <CalendarDays className="h-4 w-4 text-slate-400" />
          </div>
          {upcomingTasks.length ? (
            <div className="mt-4 space-y-2.5">
              {upcomingTasks.map(({ job, company, referral, daysLeft }) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-slate-50"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      daysLeft <= 7 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {referral ? <FileText className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-[11px] font-semibold text-slate-800">
                        {referral ? `Follow up: ${job.title}` : `Apply: ${job.title}`}
                      </span>
                      <span
                        className={`shrink-0 text-[9px] font-semibold ${
                          daysLeft <= 7 ? 'text-rose-600' : 'text-amber-600'
                        }`}
                      >
                        {relativeDate(job.applicationDeadline)}
                      </span>
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-500">
                      {company?.name || 'Company'} · Deadline {formattedDate(job.applicationDeadline)}
                    </span>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-medium text-slate-400">
                      {referral ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Referral {referral.status.toLowerCase()}
                        </>
                      ) : (
                        <>
                          {daysLeft <= 7 ? (
                            <ArrowUpRight className="h-3 w-3 text-rose-500" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3 text-amber-500" />
                          )}
                          Application deadline
                        </>
                      )}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
              <CalendarDays className="mx-auto h-5 w-5 text-slate-300" />
              <p className="mt-2 text-xs font-semibold text-slate-600">You’re all caught up</p>
              <p className="mt-1 text-[11px] text-slate-400">New application deadlines will show here.</p>
            </div>
          )}
        </article>
      </section>
    </AppShell>
  );
}
