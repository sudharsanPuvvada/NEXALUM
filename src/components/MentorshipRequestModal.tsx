import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, X } from 'lucide-react';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { mentorshipRequestSchema } from '@/types/validation';
import type { UserProfile } from '@/types/domain';
import type { z } from 'zod';

type FormValues = z.infer<typeof mentorshipRequestSchema>;

export function MentorshipRequestModal({
  open,
  mentor,
  onClose,
}: {
  open: boolean;
  mentor: UserProfile | null;
  onClose: () => void;
}) {
  const { submitMentorshipRequest } = usePlatform();
  const { pushToast } = useToast();

  const availableSlots =
    mentor?.mentorshipSlots.filter((s) => !s.isBooked) || [];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(mentorshipRequestSchema),
    values: {
      alumniId: mentor?.id || '',
      topic: availableSlots[0]?.expertiseTopic || 'Career Guidance & Interview Prep',
      preferredSlot: availableSlots[0]
        ? `${availableSlots[0].dayOfWeek} · ${availableSlots[0].timeSlot}`
        : 'Flexible Weekend Slot',
      notes: '',
    },
  });

  if (!open || !mentor) return null;

  const onSubmit = (values: FormValues) => {
    const res = submitMentorshipRequest(values);
    if (!res.ok) {
      pushToast('Mentorship request blocked', res.error, 'error');
      return;
    }
    pushToast('Mentorship session requested', `Sent to ${mentor.fullName}.`);
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Book 1-on-1 Mentorship</h2>
            <p className="text-sm text-slate-600">
              With {mentor.fullName} · {mentor.currentDesignation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Session Topic</label>
            <input
              {...register('topic')}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-hidden"
            />
            {errors.topic && <p className="mt-1 text-xs text-rose-600">{errors.topic.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Available Time Slots
            </label>
            {availableSlots.length > 0 ? (
              <select
                {...register('preferredSlot')}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-hidden"
              >
                {availableSlots.map((slot) => (
                  <option key={slot.id} value={`${slot.dayOfWeek} · ${slot.timeSlot}`}>
                    {slot.dayOfWeek} · {slot.timeSlot} ({slot.expertiseTopic})
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...register('preferredSlot')}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Questions / Context
            </label>
            <textarea
              rows={3}
              {...register('notes')}
              placeholder="Share what you'd like to discuss (e.g. backend system design, portfolio review)..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-hidden"
            />
            {errors.notes && <p className="mt-1 text-xs text-rose-600">{errors.notes.message}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Calendar className="h-4 w-4" />
              Request Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
