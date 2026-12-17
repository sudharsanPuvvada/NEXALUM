import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, FileText, Info, MessageSquare, Send, XCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, ConfirmDialog, EmptyState, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import type { ReferralStatus } from '@/types/domain';

export function ReferralsPage() {
  const {
    currentUser,
    scopedReferrals,
    scopedUsers,
    companies,
    updateReferralStatus,
    sendMessage,
  } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'ALL' | ReferralStatus>('ALL');
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const isAlumni = currentUser.role === 'ALUMNI';
  const relevantReferrals = scopedReferrals
    .filter((r) =>
      currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'
        ? true
        : isAlumni
          ? r.alumniId === currentUser.id
          : r.studentId === currentUser.id
    )
    .filter((r) => (statusFilter === 'ALL' ? true : r.status === statusFilter));

  const badgeVariant = (s: ReferralStatus) => {
    if (s === 'REFERRED' || s === 'COMPLETED' || s === 'ACCEPTED') return 'emerald';
    if (s === 'DECLINED' || s === 'CANCELLED') return 'rose';
    return 'amber';
  };

  return (
    <AppShell>
      <PageHeader
        badge="Direct Referral Workflow"
        title={isAlumni ? 'Incoming Referral Requests' : 'My Referral Requests'}
        subtitle="Structured referrals with duplicate prevention, cooldown protection, and transparent status updates."
        actions={
          <div className="flex gap-2">
            {(['ALL', 'PENDING', 'ACCEPTED', 'REFERRED', 'COMPLETED', 'DECLINED'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        }
      />

      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p>
          <strong>Referral Fairness Policy:</strong> Acceptance of a referral request enables profile
          and resume review—it never guarantees an internal referral or job interview. Students are
          capped at 5 active requests with a 24-hour cooldown after declines.
        </p>
      </div>

      {relevantReferrals.length === 0 ? (
        <EmptyState
          icon={<Send className="h-6 w-6" />}
          title="No referral requests found"
          description={
            isAlumni
              ? 'Incoming referral requests from students will appear here.'
              : 'Browse companies or use the Opportunity Matcher to submit a structured referral request.'
          }
          action={
            !isAlumni && (
              <Link
                to="/matcher"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Find Matching Alumni
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {relevantReferrals.map((ref) => {
            const student = scopedUsers.find((u) => u.id === ref.studentId);
            const alumni = scopedUsers.find((u) => u.id === ref.alumniId);
            const comp = companies.find((c) => c.id === ref.companyId);

            return (
              <Card key={ref.id} className="p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">{ref.targetRole}</h2>
                      <Badge variant={badgeVariant(ref.status)}>{ref.status}</Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-600">
                      {comp?.name} ·{' '}
                      {isAlumni
                        ? `Applicant: ${student?.fullName || 'Student'} (${student?.department} · ${student?.graduationYear})`
                        : `Alumnus: ${alumni?.fullName || 'Alumni'} (${alumni?.currentDesignation})`}
                    </p>
                    <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                      {ref.message}
                    </p>
                    {ref.resumeFileName && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700">
                        <FileText className="h-3.5 w-3.5" />
                        Resume: {ref.resumeFileName}
                      </div>
                    )}
                    {ref.alumniNote && (
                      <p className="text-xs italic text-emerald-800">
                        Reviewer note: "{ref.alumniNote}"
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-[11px] text-slate-400">
                      Updated {new Date(ref.updatedAt).toLocaleDateString()}
                    </span>

                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const partnerId = isAlumni ? ref.studentId : ref.alumniId;
                          sendMessage(
                            partnerId,
                            `Referral: ${ref.targetRole}`,
                            `Following up regarding ${ref.targetRole}.`
                          );
                          navigate('/messages');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Message
                      </button>

                      {!isAlumni && ref.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => setCancelId(ref.id)}
                          className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          Cancel Request
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isAlumni && (ref.status === 'PENDING' || ref.status === 'ACCEPTED' || ref.status === 'REFERRED') && (
                  <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <input
                      value={noteDrafts[ref.id] || ''}
                      onChange={(e) =>
                        setNoteDrafts((d) => ({ ...d, [ref.id]: e.target.value }))
                      }
                      placeholder="Optional note or request additional details..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <div className="flex flex-wrap gap-2">
                      {ref.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updateReferralStatus(ref.id, 'ACCEPTED', noteDrafts[ref.id]);
                              pushToast('Referral accepted');
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateReferralStatus(ref.id, 'DECLINED', noteDrafts[ref.id]);
                              pushToast('Referral declined', undefined, 'info');
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Decline
                          </button>
                        </>
                      )}
                      {ref.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateReferralStatus(ref.id, 'REFERRED', noteDrafts[ref.id]);
                            pushToast('Marked as Referred');
                          }}
                          className="rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Mark as Referred
                        </button>
                      )}
                      {ref.status === 'REFERRED' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateReferralStatus(ref.id, 'COMPLETED', noteDrafts[ref.id]);
                            pushToast('Marked as Completed');
                          }}
                          className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelId)}
        title="Cancel referral request?"
        description="Cancelling a pending request frees up your active quota, though a 24-hour cooldown applies before re-requesting the same alumnus."
        confirmLabel="Cancel Request"
        danger
        onCancel={() => setCancelId(null)}
        onConfirm={() => {
          if (cancelId) {
            updateReferralStatus(cancelId, 'CANCELLED');
            pushToast('Request cancelled', undefined, 'info');
          }
          setCancelId(null);
        }}
      />
    </AppShell>
  );
}
