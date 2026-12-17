import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { usePlatform } from '@/store/platformStore';
import { Badge, Card } from '@/components/ui';

export function LandingPage() {
  const { companies, scopedAlumni, scopedJobs } = usePlatform();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-violet-700 to-blue-600 text-sm font-extrabold text-white">
              AB
            </div>
            <div>
              <span className="font-display text-base font-extrabold text-slate-900">
                AlumniBridge
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-violet-600 uppercase">
                NEXALUM
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <Link to="/companies" className="hover:text-slate-900">
              Companies
            </Link>
            <Link to="/alumni" className="hover:text-slate-900">
              Alumni Directory
            </Link>
            <Link to="/jobs" className="hover:text-slate-900">
              Jobs
            </Link>
            <Link to="/matcher" className="hover:text-slate-900">
              Opportunity Matcher
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-slate-800"
            >
              Join Campus Network
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pt-16 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge variant="violet" className="mb-4 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5" />
                Alumni-to-Opportunity Network · College-Exclusive
              </Badge>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Connecting Alumni.{' '}
                <span className="bg-gradient-to-r from-violet-700 to-blue-600 bg-clip-text text-transparent">
                  Unlocking Opportunities.
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
                Stop cold-messaging strangers and waiting weeks for connection requests. Discover
                verified alumni from your college organized by company, designation, skills, and
                explicit referral availability—all in one trusted campus ecosystem.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/companies"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                >
                  Explore Company Intelligence
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/matcher"
                  className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-6 py-3.5 text-sm font-semibold text-violet-700 hover:bg-violet-100"
                >
                  <Sparkles className="h-4 w-4" />
                  Try Opportunity-to-Alumni Matcher
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Admin-verified alumni identities
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-violet-600" />
                  Opt-in referral & privacy controls
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-blue-600" />
                  Multi-college tenant isolation
                </span>
              </div>
            </div>

            {/* Interactive Workflow Card */}
            <div className="lg:col-span-5">
              <Card className="border-slate-200 bg-white p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-violet-600 uppercase">
                      Core Referral Workflow
                    </p>
                    <h3 className="text-base font-bold text-slate-900">
                      Amazon · Software Dev Engineer
                    </h3>
                  </div>
                  <Badge variant="emerald">Live Sample</Badge>
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      step: '1',
                      title: 'Find Opening or Paste Job URL',
                      desc: 'Active SDE-1 opening matched with skills (Java, AWS, System Design).',
                    },
                    {
                      step: '2',
                      title: 'Discover Verified Company Alumni',
                      desc: `${scopedAlumni.length} verified campus alumni across ${companies.length} top companies.`,
                    },
                    {
                      step: '3',
                      title: 'Check Referral Readiness Signals',
                      desc: 'See opt-in availability, seniority, and matching technical background.',
                    },
                    {
                      step: '4',
                      title: 'Submit & Track Structured Request',
                      desc: 'Attach resume, avoid duplicates, track PENDING → ACCEPTED → REFERRED.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-600">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-white">
                  <div className="text-xs">
                    <span className="font-semibold">{scopedJobs.length} active openings</span> in
                    sample campus network
                  </div>
                  <Link
                    to="/dashboard/student"
                    className="text-xs font-semibold text-violet-300 hover:text-white"
                  >
                    Open Dashboard →
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Six Core Modules */}
      <section className="border-t border-slate-100 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-violet-600 uppercase">
              Built for Real Campus Impact
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-slate-900">
              Six integrated modules, zero cold-outreach friction
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Building2,
                title: 'Company Intelligence Pages',
                desc: 'Explore verified alumni grouped by designation, department, experience level, open referrals, and active openings.',
              },
              {
                icon: Users,
                title: 'Smart Alumni Discovery',
                desc: 'Filter alumni by company, designation, skills, graduation year, location, and explicit referral/mentorship opt-in.',
              },
              {
                icon: Briefcase,
                title: 'Job Opportunity Hub',
                desc: 'Alumni post internal team openings while students share external roles—each automatically linked to relevant alumni.',
              },
              {
                icon: CheckCircle2,
                title: 'Direct Referral Workflow',
                desc: 'Structured requests with resume attachments, idempotency, anti-spam cooldowns, and transparent status tracking.',
              },
              {
                icon: Compass,
                title: '1-on-1 Mentorship Network',
                desc: 'Book mock interviews and career guidance sessions with Senior Engineers, Tech Leads, Managers, and Directors.',
              },
              {
                icon: Sparkles,
                title: 'Intelligent Job-to-Alumni Matcher',
                desc: 'Paste any job description or URL to extract required skills and rank alumni with explainable relevance signals.',
              },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <Card key={mod.title} className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{mod.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <p>AlumniBridge (NEXALUM) · College-Exclusive Career & Referral Ecosystem</p>
          <div className="flex gap-5">
            <Link to="/privacy" className="hover:text-slate-900">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-slate-900">
              Terms of Service
            </Link>
            <Link to="/login" className="hover:text-slate-900">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
