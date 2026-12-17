import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Flag,
  Github,
  Linkedin,
  Lock,
  MapPin,
  MessageSquare,
  Send,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, VerificationBadge } from '@/components/ui';
import { ReferralRequestModal } from '@/components/ReferralRequestModal';
import { MentorshipRequestModal } from '@/components/MentorshipRequestModal';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { trackEvent } from '@/lib/analytics';

export function AlumniProfilePage() {
  const { alumniId } = useParams();
  const navigate = useNavigate();
  const { scopedAlumni, companies, currentUser, sendMessage, reportEntity } = usePlatform();
  const { pushToast } = useToast();
  const [referralOpen, setReferralOpen] = useState(false);
  const [mentorshipOpen, setMentorshipOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const alumni = scopedAlumni.find((a) => a.id === alumniId);
  const company = companies.find((c) => c.id === alumni?.currentCompanyId);

  useEffect(() => {
    if (alumni) {
      void trackEvent('alumni_profile_viewed', { alumniId: alumni.id });
    }
  }, [alumni]);

  if (!alumni) {
    return (
      <AppShell>
        <EmptyState
          title="Profile unavailable"
          description="This profile may belong to another institution, be awaiting verification, or have opted out of discovery."
          action={
            <Link to="/alumni" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
              Back to Alumni Directory
            </Link>
          }
        />
      </AppShell>
    );
  }

  const startChat = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const res = sendMessage(
      alumni.id,
      `Connecting with ${alumni.fullName}`,
      `Hi ${alumni.fullName.split(' ')[0]}, I'm a fellow student from your college looking to connect!`
    );
    if (res.ok) {
      pushToast('Conversation started');
      navigate('/messages');
    } else {
      pushToast('Unable to message', res.error, 'error');
    }
  };

  const submitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim().length < 10) {
      pushToast('Please provide more detail', 'Minimum 10 characters required.', 'error');
      return;
    }
    reportEntity('PROFILE', alumni.id, reportReason);
    setReportOpen(false);
    setReportReason('');
    pushToast('Report submitted', 'College administrators will review this profile.');
  };

  return (
    <AppShell>
      <Link to="/alumni" className="text-xs font-semibold text-violet-700 hover:underline">
        ← Back to Alumni Directory
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-12">
        {/* Main Profile */}
        <div className="space-y-6 lg:col-span-8">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-violet-700 text-lg font-extrabold text-white">
                  {alumni.avatarInitials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-bold text-slate-900">
                      {alumni.fullName}
                    </h1>
                    <VerificationBadge status={alumni.verificationStatus} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-700">{alumni.headline}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>
                      {alumni.degree} · {alumni.department} · Batch {alumni.graduationYear}
                    </span>
                    {alumni.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {alumni.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReportOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-100 hover:text-rose-600"
              >
                <Flag className="h-3.5 w-3.5" /> Report
              </button>
            </div>

            {reportOpen && (
              <form
                onSubmit={submitReport}
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4"
              >
                <p className="text-xs font-bold text-rose-900">Report Profile Concern</p>
                <textarea
                  rows={2}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Describe inaccurate affiliation or inappropriate conduct..."
                  className="mt-2 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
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

            {alumni.bio && (
              <p className="mt-5 text-sm leading-relaxed text-slate-600">{alumni.bio}</p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {alumni.skills.map((skill) => (
                <Badge key={skill} variant="violet">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              {alumni.openToReferrals && (
                <button
                  type="button"
                  onClick={() => setReferralOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Send className="h-3.5 w-3.5" /> Request Referral
                </button>
              )}
              {alumni.openToMentorship && (
                <button
                  type="button"
                  onClick={() => setMentorshipOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-700"
                >
                  <Calendar className="h-3.5 w-3.5" /> Request 1-on-1 Mentorship
                </button>
              )}
              <button
                type="button"
                onClick={startChat}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Message
              </button>

              {alumni.linkedinUrl && (
                <a
                  href={alumni.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                >
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </a>
              )}
              {alumni.githubUrl && (
                <a
                  href={alumni.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              )}
            </div>
          </Card>

          {/* Career Journey Timeline */}
          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">Alumni Career Journey</h2>
            <p className="text-xs text-slate-500">
              Progression from graduation to current leadership role
            </p>

            <div className="mt-5 space-y-5 border-l-2 border-violet-200 pl-5">
              {alumni.employmentHistory.map((emp) => (
                <div key={emp.id} className="relative">
                  <span
                    className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${
                      emp.isCurrent ? 'bg-violet-600' : 'bg-slate-400'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{emp.designation}</h3>
                    <span className="text-xs font-medium text-slate-500">
                      {emp.startDate.slice(0, 7)} — {emp.isCurrent ? 'Present' : emp.endDate?.slice(0, 7)}
                    </span>
                  </div>
                  <Link
                    to={`/companies/${emp.companyId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
                  >
                    <Briefcase className="h-3 w-3" /> {emp.companyName} · {emp.department}
                  </Link>
                  {emp.summary && <p className="mt-1 text-xs text-slate-600">{emp.summary}</p>}
                </div>
              ))}
              <div className="relative">
                <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-white" />
                <h3 className="text-sm font-bold text-slate-900">
                  Graduated · {alumni.degree} {alumni.department}
                </h3>
                <p className="text-xs text-slate-500">Class of {alumni.graduationYear}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar: Availability & Privacy */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="p-5">
            <h2 className="text-sm font-bold text-slate-900">Availability & Privacy</h2>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">Referral Requests</span>
                <Badge variant={alumni.openToReferrals ? 'emerald' : 'neutral'}>
                  {alumni.openToReferrals ? 'Opted In' : 'Paused'}
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">1-on-1 Mentorship</span>
                <Badge variant={alumni.openToMentorship ? 'blue' : 'neutral'}>
                  {alumni.openToMentorship ? 'Available' : 'Paused'}
                </Badge>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-slate-200 p-3 text-slate-600">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  {alumni.showEmail
                    ? `Email: ${alumni.email}`
                    : 'Personal email & phone are protected by privacy preferences.'}
                </span>
              </div>
            </div>
          </Card>

          {alumni.mentorshipSlots.length > 0 && (
            <Card className="p-5">
              <h2 className="text-sm font-bold text-slate-900">Published Mentorship Slots</h2>
              <div className="mt-3 space-y-2">
                {alumni.mentorshipSlots.map((slot) => (
                  <div key={slot.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-900">{slot.expertiseTopic}</p>
                    <p className="text-slate-500">
                      {slot.dayOfWeek} · {slot.timeSlot}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      <ReferralRequestModal
        open={referralOpen}
        alumni={alumni}
        company={company}
        onClose={() => setReferralOpen(false)}
      />
      <MentorshipRequestModal
        open={mentorshipOpen}
        mentor={alumni}
        onClose={() => setMentorshipOpen(false)}
      />
    </AppShell>
  );
}
