import { useMemo, useState } from 'react';
import { Calendar, Compass, Search, Star } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { MentorshipRequestModal } from '@/components/MentorshipRequestModal';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import type { UserProfile } from '@/types/domain';

export function MentorshipPage() {
  const {
    currentUser,
    scopedAlumni,
    scopedUsers,
    companies,
    scopedMentorships,
    updateMentorshipStatus,
    updateCurrentUserProfile,
  } = usePlatform();
  const { pushToast } = useToast();
  const [topicQuery, setTopicQuery] = useState('');
  const [selectedMentor, setSelectedMentor] = useState<UserProfile | null>(null);
  const [newDay, setNewDay] = useState('Saturday');
  const [newTime, setNewTime] = useState('11:00 AM - 11:45 AM IST');
  const [newTopic, setNewTopic] = useState('Mock Interview & Resume Critique');

  const mentors = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    return scopedAlumni.filter((a) => {
      if (!a.openToMentorship) return false;
      if (!q) return true;
      return `${a.fullName} ${a.currentDesignation || ''} ${a.skills.join(' ')} ${a.mentorshipSlots
        .map((s) => s.expertiseTopic)
        .join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [scopedAlumni, topicQuery]);

  const mySessions = scopedMentorships.filter((m) =>
    currentUser?.role === 'ALUMNI'
      ? m.alumniId === currentUser.id
      : currentUser?.role === 'STUDENT'
        ? m.studentId === currentUser.id
        : true
  );

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const slot = {
      id: `slot-${Date.now()}`,
      dayOfWeek: newDay,
      timeSlot: newTime,
      expertiseTopic: newTopic,
      isBooked: false,
    };
    updateCurrentUserProfile({
      openToMentorship: true,
      mentorshipSlots: [...currentUser.mentorshipSlots, slot],
    });
    pushToast('Mentorship slot published', `${newDay} · ${newTime}`);
  };

  return (
    <AppShell>
      <PageHeader
        badge="Alumni Mentorship Network"
        title="1-on-1 Career Mentorship"
        subtitle="Connect with senior engineers, tech leads, engineering managers, and directors for mock interviews and career guidance."
      />

      {currentUser?.role === 'ALUMNI' && (
        <Card className="mb-6 p-5">
          <h2 className="text-sm font-bold text-slate-900">Publish Available Time Slot</h2>
          <form onSubmit={addSlot} className="mt-3 grid gap-3 sm:grid-cols-4">
            <select
              value={newDay}
              onChange={(e) => setNewDay(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              {['Monday', 'Wednesday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <input
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              placeholder="Time slot"
            />
            <input
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              placeholder="Expertise topic"
            />
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
            >
              + Add Slot
            </button>
          </form>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Mentor Discovery */}
        <div className="space-y-4 lg:col-span-7">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder="Filter mentors by expertise, role, or skill (e.g. System Design, ML)..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm"
            />
          </div>

          {mentors.length === 0 ? (
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="No mentors match your filter"
              description="Try clearing the search query to see all available mentors."
            />
          ) : (
            mentors.map((mentor) => {
              const comp = companies.find((c) => c.id === mentor.currentCompanyId);
              return (
                <Card key={mentor.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{mentor.fullName}</h3>
                        <Badge variant="violet">{mentor.seniorityLevel?.replace('_', ' ')}</Badge>
                      </div>
                      <p className="text-xs font-medium text-slate-600">
                        {mentor.currentDesignation} @ {comp?.name} · {mentor.yearsOfExperience} yrs
                        exp
                      </p>
                      <div className="mt-3 space-y-1.5">
                        {mentor.mentorshipSlots.map((slot) => (
                          <div
                            key={slot.id}
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1 text-xs text-slate-700 mr-2"
                          >
                            <Calendar className="h-3.5 w-3.5 text-violet-600" />
                            <span>
                              {slot.dayOfWeek} · {slot.timeSlot} ({slot.expertiseTopic})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedMentor(mentor)}
                      className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Schedule 1-on-1
                    </button>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Session Tracker */}
        <div className="lg:col-span-5">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Your Mentorship Sessions</h2>
            <div className="mt-4 space-y-3">
              {mySessions.length === 0 ? (
                <p className="text-xs text-slate-500">No mentorship sessions scheduled yet.</p>
              ) : (
                mySessions.map((sess) => {
                  const partner = scopedUsers.find(
                    (u) =>
                      u.id ===
                      (currentUser?.role === 'ALUMNI' ? sess.studentId : sess.alumniId)
                  );
                  return (
                    <div key={sess.id} className="rounded-xl border border-slate-200 p-4 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{sess.topic}</p>
                          <p className="text-slate-600">
                            With {partner?.fullName} · {sess.preferredSlot}
                          </p>
                        </div>
                        <Badge
                          variant={
                            sess.status === 'ACCEPTED' || sess.status === 'COMPLETED'
                              ? 'emerald'
                              : 'amber'
                          }
                        >
                          {sess.status}
                        </Badge>
                      </div>
                      <p className="mt-2 text-slate-600">{sess.notes}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {currentUser?.role === 'ALUMNI' && sess.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                updateMentorshipStatus(sess.id, 'ACCEPTED');
                                pushToast('Session accepted');
                              }}
                              className="rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateMentorshipStatus(sess.id, 'DECLINED')}
                              className="rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-700"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {sess.status === 'ACCEPTED' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateMentorshipStatus(sess.id, 'COMPLETED', {
                                rating: 5,
                                comment: 'Insightful session!',
                              });
                              pushToast('Session marked complete & rated 5/5');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1 font-semibold text-white"
                          >
                            <Star className="h-3 w-3" /> Complete & Rate 5★
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </div>

      <MentorshipRequestModal
        open={Boolean(selectedMentor)}
        mentor={selectedMentor}
        onClose={() => setSelectedMentor(null)}
      />
    </AppShell>
  );
}
