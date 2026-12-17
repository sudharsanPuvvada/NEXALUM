import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Send,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader, VerificationBadge } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';

export function AlumniDashboard() {
  const {
    currentUser,
    scopedUsers,
    scopedJobs,
    scopedReferrals,
    scopedMentorships,
    updateCurrentUserProfile,
    updateReferralStatus,
    updateMentorshipStatus,
  } = usePlatform();
  const { pushToast } = useToast();

  if (!currentUser) return null;

  const incomingReferrals = scopedReferrals.filter((r) => r.alumniId === currentUser.id);
  const incomingMentorships = scopedMentorships.filter((m) => m.alumniId === currentUser.id);
  const myPostedJobs = scopedJobs.filter((j) => j.postedByUserId === currentUser.id);
  const assistedReferrals = incomingReferrals.filter(
    (r) => r.status === 'REFERRED' || r.status === 'COMPLETED' || r.status === 'ACCEPTED'
  ).length;

  const toggleFlag = (field: 'isDiscoverable' | 'openToReferrals' | 'openToMentorship') => {
    const nextVal = !currentUser[field];
    updateCurrentUserProfile({ [field]: nextVal });
    pushToast('Preference updated', `${field} set to ${nextVal ? 'Enabled' : 'Paused'}.`);
  };

  return (
    <AppShell>
      <PageHeader
        badge="Alumni Partner Hub"
        title={`Welcome, ${currentUser.fullName.replace(/\s*\(.*?\)/, '')}`}
        subtitle={`${currentUser.currentDesignation || 'Alumni'} · Class of ${currentUser.graduationYear}`}
        actions={
          <div className="flex items-center gap-2">
            <VerificationBadge status={currentUser.verificationStatus} />
            <Link
              to="/jobs"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              + Post Job Opening
            </Link>
          </div>
        }
      />

      {currentUser.verificationStatus !== 'VERIFIED' && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Your alumni profile is currently <strong>{currentUser.verificationStatus}</strong>. Until
          a College Admin verifies your graduation record, your profile remains hidden from student
          searches.
        </div>
      )}

      {/* Voluntary Participation & Privacy Controls */}
      <Card className="mb-6 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Voluntary Visibility & Availability Controls
            </h2>
            <p className="text-xs text-slate-600">
              You have complete control over whether students can discover your profile or send
              requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[
              { key: 'isDiscoverable' as const, label: 'Directory Visible', icon: Eye },
              { key: 'openToReferrals' as const, label: 'Open to Referrals', icon: Send },
              { key: 'openToMentorship' as const, label: 'Open to Mentorship', icon: Calendar },
            ].map((item) => {
              const Icon = item.icon;
              const active = currentUser[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleFlag(item.key)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}: {active ? 'ON' : 'OFF'}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Contribution Recognition (Collaborative, Non-Competitive) */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Referral Support</span>
            <HeartHandshake className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{assistedReferrals}</p>
          <p className="text-xs text-slate-500">Students reviewed or referred</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Mentorship Sessions</span>
            <Award className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{incomingMentorships.length}</p>
          <p className="text-xs text-slate-500">1-on-1 career guidance requests</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Jobs Shared</span>
            <Briefcase className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{myPostedJobs.length}</p>
          <p className="text-xs text-slate-500">Active & archived opportunities</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Incoming Referrals */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Incoming Referral Queue</h2>
            <Link to="/referrals" className="text-xs font-semibold text-violet-700 hover:underline">
              Manage all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {incomingReferrals.length === 0 ? (
              <EmptyState
                title="No incoming referral requests"
                description="When students request referrals for your company, they appear here."
              />
            ) : (
              incomingReferrals.map((ref) => {
                const student = scopedUsers.find((u) => u.id === ref.studentId);
                return (
                  <div key={ref.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {student?.fullName || 'Student'}
                        </p>
                        <p className="text-xs text-slate-600">{ref.targetRole}</p>
                      </div>
                      <Badge variant="violet">{ref.status}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{ref.message}</p>
                    {ref.status === 'PENDING' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateReferralStatus(ref.id, 'ACCEPTED', 'Happy to review!');
                            pushToast('Referral accepted');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateReferralStatus(ref.id, 'DECLINED', 'Not a fit for this role right now.');
                            pushToast('Request declined', undefined, 'info');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Incoming Mentorship */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Mentorship Requests</h2>
            <Link to="/mentorship" className="text-xs font-semibold text-violet-700 hover:underline">
              Schedule
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {incomingMentorships.length === 0 ? (
              <EmptyState
                title="No mentorship requests yet"
                description="Manage your available time slots in Settings or Mentorship."
              />
            ) : (
              incomingMentorships.map((ment) => {
                const student = scopedUsers.find((u) => u.id === ment.studentId);
                return (
                  <div key={ment.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{ment.topic}</p>
                        <p className="text-xs text-slate-600">
                          {student?.fullName} · {ment.preferredSlot}
                        </p>
                      </div>
                      <Badge variant="blue">{ment.status}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{ment.notes}</p>
                    {ment.status === 'PENDING' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateMentorshipStatus(ment.id, 'ACCEPTED');
                            pushToast('Mentorship confirmed');
                          }}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Confirm Session
                        </button>
                        <button
                          type="button"
                          onClick={() => updateMentorshipStatus(ment.id, 'DECLINED')}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
