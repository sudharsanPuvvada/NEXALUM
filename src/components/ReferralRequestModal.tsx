import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info, Send, Upload, X } from 'lucide-react';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { referralRequestSchema } from '@/types/validation';
import type { Company, JobPosting, UserProfile } from '@/types/domain';
import type { z } from 'zod';

type FormValues = z.infer<typeof referralRequestSchema>;

export function ReferralRequestModal({
  open,
  alumni,
  company,
  job,
  onClose,
}: {
  open: boolean;
  alumni: UserProfile | null;
  company?: Company;
  job?: JobPosting;
  onClose: () => void;
}) {
  const { currentUser, submitReferralRequest, uploadResumeFile } = usePlatform();
  const { pushToast } = useToast();
  const [uploadedResumeName, setUploadedResumeName] = useState<string | undefined>(
    currentUser?.resumeFileName
  );
  const [uploadedResumeUrl, setUploadedResumeUrl] = useState<string | undefined>(
    currentUser?.resumeUrl
  );
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(referralRequestSchema),
    values: {
      alumniId: alumni?.id || '',
      companyId: company?.id || alumni?.currentCompanyId || '',
      jobId: job?.id,
      targetRole: job?.title || `${company?.name || 'Software'} Engineering Role`,
      message: '',
      resumeFileName: uploadedResumeName,
    },
  });

  if (!open || !alumni) return null;

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const res = await uploadResumeFile(file);
    setUploading(false);
    if (!res.ok || !res.data) {
      pushToast('Resume upload failed', res.error, 'error');
      return;
    }
    setUploadedResumeName(res.data.fileName);
    setUploadedResumeUrl(res.data.url);
    pushToast('Resume attached', res.data.fileName);
  };

  const onSubmit = (values: FormValues) => {
    const res = submitReferralRequest({
      alumniId: values.alumniId,
      companyId: values.companyId,
      jobId: values.jobId,
      targetRole: values.targetRole,
      message: values.message,
      resumeFileName: uploadedResumeName || currentUser?.resumeFileName,
      resumeUrl: uploadedResumeUrl || currentUser?.resumeUrl,
    });
    if (!res.ok) {
      pushToast('Could not submit referral request', res.error, 'error');
      return;
    }
    pushToast(
      'Referral request sent',
      `Your structured request was delivered to ${alumni.fullName}.`
    );
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Request a Referral</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              To <span className="font-semibold text-slate-900">{alumni.fullName}</span> ·{' '}
              {alumni.currentDesignation} {company ? `@ ${company.name}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-xs text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>
            A referral request allows an alumnus to review your profile and choose whether to refer
            you. Acceptance does not guarantee a referral or job interview.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Target Role</label>
            <input
              {...register('targetRole')}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-hidden"
            />
            {errors.targetRole && (
              <p className="mt-1 text-xs text-rose-600">{errors.targetRole.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Resume Attachment (PDF/DOC/DOCX, max 5 MB)
            </label>
            <div className="mt-1 flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5">
              <span className="truncate text-xs text-slate-700">
                {uploadedResumeName || currentUser?.resumeFileName || 'No resume attached yet'}
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-violet-700 shadow-2xs ring-1 ring-slate-200 hover:bg-violet-50">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Attach File'}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Personalized Pitch & Relevance Note
            </label>
            <textarea
              rows={4}
              {...register('message')}
              placeholder="Briefly share why you're a strong fit, relevant projects/skills, and the job ID or link..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-hidden"
            />
            {errors.message && (
              <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
            )}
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
              disabled={isSubmitting || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              Submit Referral Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
