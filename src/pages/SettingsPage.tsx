import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CircleHelp, Lock, Plus, RotateCcw, Save, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Card, ConfirmDialog, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';

export function SettingsPage() {
  const {
    currentUser,
    companies,
    updateCurrentUserProfile,
    requestEmailChange,
    uploadAvatarFile,
    uploadResumeFile,
    deactivateCurrentAccount,
    resetDemoData,
  } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [headline, setHeadline] = useState(currentUser?.headline || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [skillsInput, setSkillsInput] = useState(currentUser?.skills.join(', ') || '');
  const [fullName, setFullName] = useState(currentUser?.fullName.replace(/\s*\(.*?\)/, '') || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [emailSaving, setEmailSaving] = useState(false);
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser?.linkedinUrl || '');
  const [githubUrl, setGithubUrl] = useState(currentUser?.githubUrl || '');
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  // Add employment record form for alumni
  const [empCompanyId, setEmpCompanyId] = useState(companies[0]?.id || '');
  const [empDesignation, setEmpDesignation] = useState('');
  const [empStart, setEmpStart] = useState('2024-01-01');

  if (!currentUser) return null;

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      pushToast('Name required', 'Enter your name before saving your profile.', 'error');
      return;
    }
    const result = updateCurrentUserProfile({
      fullName: fullName.trim(),
      phone: phone.trim() || undefined,
      headline,
      bio,
      skills: skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      linkedinUrl: linkedinUrl || undefined,
      githubUrl: githubUrl || undefined,
    });
    if (!result.ok) {
      pushToast('Profile not saved', result.error || 'Please try again.', 'error');
      return;
    }
    pushToast('Profile saved', 'Your professional details have been updated.');
  };

  const saveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailSaving(true);
    const result = await requestEmailChange(email);
    setEmailSaving(false);
    if (!result.ok) {
      pushToast('Email not updated', result.error || 'Please try again.', 'error');
      return;
    }
    if (result.data?.verificationRequired) {
      pushToast('Verification email sent', 'Confirm the link to update your sign-in email.');
      return;
    }
    pushToast('Email updated', 'Your account email has been changed.');
  };

  const addEmployment = (e: React.FormEvent) => {
    e.preventDefault();
    const comp = companies.find((c) => c.id === empCompanyId);
    if (!comp || !empDesignation.trim()) return;
    const record = {
      id: `emp-${Date.now()}`,
      companyId: comp.id,
      companyName: comp.name,
      designation: empDesignation.trim(),
      department: currentUser.department,
      startDate: empStart,
      isCurrent: false,
    };
    updateCurrentUserProfile({
      employmentHistory: [record, ...currentUser.employmentHistory],
    });
    setEmpDesignation('');
    pushToast('Career history updated', `Added ${record.designation} @ ${comp.name}`);
  };

  const handleResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await uploadResumeFile(file);
    if (!res.ok) {
      pushToast('Upload rejected', res.error, 'error');
      return;
    }
    pushToast('Resume uploaded securely', res.data?.fileName);
  };

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const result = await uploadAvatarFile(file);
    input.value = '';
    if (!result.ok) {
      pushToast('Profile photo not updated', result.error, 'error');
      return;
    }
    pushToast('Profile photo updated');
  };

  return (
    <AppShell>
      <PageHeader
        badge="Account, Privacy & Preferences"
        title="Settings"
        subtitle="Manage your professional profile, career history, privacy opt-ins, and notification preferences."
        actions={
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              pushToast('Sample data reset', 'Restored fresh institutional seed dataset.', 'info');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card id="profile" className="scroll-mt-24 p-6">
            <h2 className="text-base font-bold text-slate-900">Professional Profile</h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  currentUser.avatarInitials
                )}
              </span>
              <div>
                <label
                  htmlFor="profile-photo"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Change photo
                </label>
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Upload profile photo"
                  onChange={handleAvatar}
                  className="sr-only"
                />
                <p className="mt-1 text-[10px] text-slate-400">JPG, PNG, or WebP · up to 512 KB</p>
              </div>
            </div>
            <form onSubmit={saveEmail} className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <label htmlFor="profile-email" className="block text-xs font-semibold text-slate-700">
                    Sign-in email
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={emailSaving || email.trim().toLowerCase() === currentUser.email.toLowerCase()}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {emailSaving ? 'Sending…' : 'Update email'}
                </button>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">
                A verification link is required before a new sign-in email takes effect.
              </p>
            </form>
            <form onSubmit={saveProfile} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700">
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="profile-phone" className="block text-xs font-semibold text-slate-700">
                    Contact phone
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Headline</label>
                <input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Bio / Summary</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Technical Skills (comma-separated)
                </label>
                <input
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">LinkedIn URL</label>
                  <input
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">GitHub URL</label>
                  <input
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                <Save className="h-3.5 w-3.5" /> Save Profile
              </button>
            </form>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">Resume & Document Vault</h2>
            <p className="mt-1 text-xs text-slate-500">
              Private Firebase Storage upload (PDF/DOC/DOCX, max 5 MB). Only visible to alumni when
              you attach it to a referral request.
            </p>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <span className="text-xs font-medium text-slate-700">
                Current file: {currentUser.resumeFileName || 'None uploaded'}
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-violet-700 ring-1 ring-slate-200">
                <Upload className="h-3.5 w-3.5" /> Upload Resume
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResume}
                  className="hidden"
                />
              </label>
            </div>
          </Card>

          {currentUser.role === 'ALUMNI' && (
            <Card className="p-6">
              <h2 className="text-base font-bold text-slate-900">Add Employment History</h2>
              <form onSubmit={addEmployment} className="mt-3 grid gap-3 sm:grid-cols-3">
                <select
                  value={empCompanyId}
                  onChange={(e) => setEmpCompanyId(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={empDesignation}
                  onChange={(e) => setEmpDesignation(e.target.value)}
                  placeholder="Role / Designation"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={empStart}
                  onChange={(e) => setEmpStart(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold text-white sm:col-span-3"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Career Milestone
                </button>
              </form>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card id="preferences" className="scroll-mt-24 p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-violet-600" />
              <h2 className="text-base font-bold text-slate-900">Privacy & Consent</h2>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              {[
                { key: 'isDiscoverable' as const, label: 'Visible in Institutional Directory' },
                { key: 'openToReferrals' as const, label: 'Accept Referral Requests' },
                { key: 'openToMentorship' as const, label: 'Accept Mentorship Requests' },
                { key: 'showEmail' as const, label: 'Expose Email on Profile (Opt-In)' },
                { key: 'showPhone' as const, label: 'Expose Phone on Profile (Opt-In)' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 p-3.5 font-medium text-slate-700"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={currentUser[item.key]}
                    onChange={(e) => {
                      updateCurrentUserProfile({ [item.key]: e.target.checked });
                      pushToast('Privacy preference updated');
                    }}
                    className="h-4 w-4 accent-violet-600"
                  />
                </label>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Notification Preferences</h2>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              {[
                { key: 'inApp' as const, label: 'In-App Notifications' },
                { key: 'email' as const, label: 'Email Digests & Alerts' },
                { key: 'referralAlerts' as const, label: 'Referral Updates' },
                { key: 'mentorshipAlerts' as const, label: 'Mentorship Scheduling' },
              ].map((pref) => (
                <label
                  key={pref.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 p-3.5 font-medium text-slate-700"
                >
                  <span>{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={currentUser.preferences[pref.key]}
                    onChange={(e) => {
                      updateCurrentUserProfile({
                        preferences: {
                          ...currentUser.preferences,
                          [pref.key]: e.target.checked,
                        },
                      });
                      pushToast('Notification setting saved');
                    }}
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>
              ))}
            </div>
          </Card>

          <Card className="border-rose-200 p-6">
            <h2 className="text-sm font-bold text-rose-900">Account Deactivation</h2>
            <p className="mt-1 text-xs text-slate-600">
              Deactivating hides your profile from search and pauses all referral/mentorship
              requests.
            </p>
            <button
              type="button"
              onClick={() => setDeactivateOpen(true)}
              className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Deactivate My Account
            </button>
          </Card>

          <Card id="support" className="scroll-mt-24 p-6">
            <div className="flex items-center gap-2">
              <CircleHelp className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Help & Support</h2>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Need help with your next step? Explore opportunities, connect with an alumnus, or send
              a message to your network.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/jobs')}
                className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Browse opportunities
              </button>
              <button
                type="button"
                onClick={() => navigate('/messages')}
                className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Go to messages
              </button>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={deactivateOpen}
        title="Deactivate your account?"
        description="Your profile will immediately be hidden from directory searches and you will be signed out."
        confirmLabel="Deactivate Account"
        danger
        onCancel={() => setDeactivateOpen(false)}
        onConfirm={async () => {
          await deactivateCurrentAccount();
          setDeactivateOpen(false);
          navigate('/login');
        }}
      />
    </AppShell>
  );
}
