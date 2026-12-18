import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  getFirebaseAuthInstance,
  getFirebaseStorageInstance,
  getFirestoreInstance,
} from '@/lib/firebase';
import { trackEvent } from '@/lib/analytics';
import {
  SEED_AUDIT_LOGS,
  SEED_COLLEGES,
  SEED_COMPANIES,
  SEED_CONVERSATIONS,
  SEED_JOBS,
  SEED_MENTORSHIPS,
  SEED_MESSAGES,
  SEED_NOTIFICATIONS,
  SEED_REFERRALS,
  SEED_REPORTS,
  SEED_USERS,
} from '@/store/seedData';
import type {
  AbuseReport,
  AppNotification,
  AuditLogEntry,
  ChatMessage,
  College,
  Company,
  Conversation,
  JobPosting,
  MentorshipRequest,
  MentorshipStatus,
  ReferralRequest,
  ReferralStatus,
  UserProfile,
  UserRole,
  VerificationStatus,
} from '@/types/domain';
import { loginSchema } from '@/types/validation';

const STORAGE_KEY = 'nexalum_alumnibridge_state_v1';
const ACTIVE_USER_KEY = 'nexalum_active_user_id_v1';

interface PersistedPlatformState {
  colleges: College[];
  companies: Company[];
  users: UserProfile[];
  jobs: JobPosting[];
  savedJobIdsByUser: Record<string, string[]>;
  referrals: ReferralRequest[];
  mentorships: MentorshipRequest[];
  conversations: Conversation[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  reports: AbuseReport[];
  auditLogs: AuditLogEntry[];
}

function loadInitialState(): PersistedPlatformState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as PersistedPlatformState;
      }
    } catch {
      // fall through to seed state
    }
  }
  return {
    colleges: SEED_COLLEGES,
    companies: SEED_COMPANIES,
    users: SEED_USERS,
    jobs: SEED_JOBS,
    savedJobIdsByUser: { 'user-student-1': ['job-1', 'job-3'] },
    referrals: SEED_REFERRALS,
    mentorships: SEED_MENTORSHIPS,
    conversations: SEED_CONVERSATIONS,
    messages: SEED_MESSAGES,
    notifications: SEED_NOTIFICATIONS,
    reports: SEED_REPORTS,
    auditLogs: SEED_AUDIT_LOGS,
  };
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'ALUMNI';
  collegeId: string;
  department: string;
  degree: string;
  graduationYear: number;
  currentCompanyName?: string;
  currentDesignation?: string;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface PlatformContextValue {
  currentUser: UserProfile | null;
  activeCollege: College | null;
  authMode: 'firebase' | 'demo';
  colleges: College[];
  companies: Company[];
  scopedUsers: UserProfile[];
  scopedAlumni: UserProfile[];
  scopedJobs: JobPosting[];
  scopedReferrals: ReferralRequest[];
  scopedMentorships: MentorshipRequest[];
  scopedConversations: Conversation[];
  allMessages: ChatMessage[];
  myNotifications: AppNotification[];
  savedJobIds: string[];
  scopedReports: AbuseReport[];
  scopedAuditLogs: AuditLogEntry[];
  allUsersForSuperAdmin: UserProfile[];
  login: (email: string, password: string) => Promise<ActionResult<UserProfile>>;
  register: (payload: RegisterPayload) => Promise<ActionResult<UserProfile>>;
  requestPasswordReset: (email: string) => Promise<ActionResult>;
  logout: () => Promise<void>;
  switchDemoUser: (userId: string) => void;
  setSuperAdminTenantScope: (collegeId: string) => void;
  resetDemoData: () => void;
  toggleSaveJob: (jobId: string) => void;
  createJobPosting: (
    input: Omit<JobPosting, 'id' | 'collegeId' | 'postedByUserId' | 'status' | 'createdAt'>
  ) => ActionResult<JobPosting>;
  reportEntity: (targetType: 'JOB' | 'PROFILE', targetId: string, reason: string) => ActionResult;
  submitReferralRequest: (input: {
    alumniId: string;
    companyId: string;
    jobId?: string;
    targetRole: string;
    message: string;
    resumeFileName?: string;
    resumeUrl?: string;
    idempotencyKey?: string;
  }) => ActionResult<ReferralRequest>;
  updateReferralStatus: (
    referralId: string,
    status: ReferralStatus,
    alumniNote?: string
  ) => ActionResult;
  submitMentorshipRequest: (input: {
    alumniId: string;
    topic: string;
    preferredSlot: string;
    notes: string;
  }) => ActionResult<MentorshipRequest>;
  updateMentorshipStatus: (
    requestId: string,
    status: MentorshipStatus,
    feedback?: { rating?: number; comment?: string }
  ) => ActionResult;
  sendMessage: (recipientId: string, subject: string, body: string) => ActionResult<Conversation>;
  markConversationRead: (conversationId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  updateCurrentUserProfile: (patch: Partial<UserProfile>) => ActionResult;
  requestEmailChange: (
    email: string
  ) => Promise<ActionResult<{ verificationRequired: boolean }>>;
  uploadAvatarFile: (file: File) => Promise<ActionResult<{ url: string }>>;
  uploadResumeFile: (file: File) => Promise<ActionResult<{ fileName: string; url: string }>>;
  deactivateCurrentAccount: () => Promise<void>;
  verifyUserAccount: (userId: string, status: VerificationStatus, note?: string) => ActionResult;
  resolveReport: (reportId: string, resolution: 'RESOLVED' | 'DISMISSED', closeTargetJob?: boolean) => ActionResult;
  onboardCollege: (input: {
    name: string;
    slug: string;
    city: string;
    country: string;
    domains: string[];
    departments: string[];
  }) => ActionResult<College>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedPlatformState>(() => loadInitialState());
  const [activeUserId, setActiveUserId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return 'user-student-1';
    return window.localStorage.getItem(ACTIVE_USER_KEY) ?? 'user-student-1';
  });
  const [superAdminTenantId, setSuperAdminTenantId] = useState<string>('college-nit-demo');
  const [authMode, setAuthMode] = useState<'firebase' | 'demo'>('demo');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      if (activeUserId) {
        window.localStorage.setItem(ACTIVE_USER_KEY, activeUserId);
      } else {
        window.localStorage.removeItem(ACTIVE_USER_KEY);
      }
    } catch {
      // ignore
    }
  }, [activeUserId]);

  // Listen to Firebase Auth state changes if a real Firebase session is active
  useEffect(() => {
    const auth = getFirebaseAuthInstance();
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      setAuthMode('firebase');
      const db = getFirestoreInstance();
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists()) {
            const storedProfile = snap.data() as UserProfile;
            const profile = {
              ...storedProfile,
              email: fbUser.email || storedProfile.email,
            };
            if (profile.email !== storedProfile.email) {
              await setDoc(doc(db, 'users', profile.id), { email: profile.email }, { merge: true });
            }
            setState((prev) => {
              const exists = prev.users.some((u) => u.id === profile.id);
              return exists
                ? { ...prev, users: prev.users.map((u) => (u.id === profile.id ? profile : u)) }
                : { ...prev, users: [profile, ...prev.users] };
            });
            setActiveUserId(profile.id);
          }
        } catch {
          // Firestore rules or offline mode fallback
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === activeUserId && u.isActive) || null,
    [state.users, activeUserId]
  );

  const effectiveCollegeId =
    currentUser?.role === 'SUPER_ADMIN'
      ? superAdminTenantId
      : currentUser?.collegeId || state.colleges[0]?.id || 'college-nit-demo';

  const activeCollege = useMemo(
    () => state.colleges.find((c) => c.id === effectiveCollegeId) || state.colleges[0] || null,
    [state.colleges, effectiveCollegeId]
  );

  // Strict college-level tenant isolation
  const scopedUsers = useMemo(
    () => state.users.filter((u) => u.collegeId === effectiveCollegeId),
    [state.users, effectiveCollegeId]
  );

  const scopedAlumni = useMemo(
    () =>
      scopedUsers.filter(
        (u) =>
          u.role === 'ALUMNI' &&
          u.isActive &&
          u.isDiscoverable &&
          u.verificationStatus === 'VERIFIED'
      ),
    [scopedUsers]
  );

  const scopedJobs = useMemo(
    () => state.jobs.filter((j) => j.collegeId === effectiveCollegeId),
    [state.jobs, effectiveCollegeId]
  );

  const scopedReferrals = useMemo(
    () => state.referrals.filter((r) => r.collegeId === effectiveCollegeId),
    [state.referrals, effectiveCollegeId]
  );

  const scopedMentorships = useMemo(
    () => state.mentorships.filter((m) => m.collegeId === effectiveCollegeId),
    [state.mentorships, effectiveCollegeId]
  );

  const scopedConversations = useMemo(() => {
    if (!currentUser) return [];
    return state.conversations.filter(
      (c) => c.collegeId === currentUser.collegeId && c.participantIds.includes(currentUser.id)
    );
  }, [state.conversations, currentUser]);

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [state.notifications, currentUser]);

  const savedJobIds = useMemo(() => {
    if (!currentUser) return [];
    return state.savedJobIdsByUser[currentUser.id] || [];
  }, [state.savedJobIdsByUser, currentUser]);

  const scopedReports = useMemo(
    () => state.reports.filter((r) => r.collegeId === effectiveCollegeId),
    [state.reports, effectiveCollegeId]
  );

  const scopedAuditLogs = useMemo(
    () =>
      state.auditLogs
        .filter((a) => currentUser?.role === 'SUPER_ADMIN' || a.collegeId === effectiveCollegeId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [state.auditLogs, currentUser?.role, effectiveCollegeId]
  );

  async function syncProfileToFirestore(profile: UserProfile) {
    const db = getFirestoreInstance();
    if (!db) return;
    try {
      await setDoc(doc(db, 'users', profile.id), profile, { merge: true });
    } catch {
      // Offline / rule fallback
    }
  }

  const login = async (email: string, password: string): Promise<ActionResult<UserProfile>> => {
    const normalizedEmail = email.trim().toLowerCase();
    const matchedLocal = state.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    const auth = getFirebaseAuthInstance();
    if (auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
        setAuthMode('firebase');
        const db = getFirestoreInstance();
        if (db) {
          const snap = await getDoc(doc(db, 'users', cred.user.uid));
          if (snap.exists()) {
            const profile = snap.data() as UserProfile;
            setActiveUserId(profile.id);
            void trackEvent('login', { method: 'firebase', role: profile.role });
            return { ok: true, data: profile };
          }
        }
        if (matchedLocal) {
          setActiveUserId(matchedLocal.id);
          void trackEvent('login', { method: 'firebase', role: matchedLocal.role });
          return { ok: true, data: matchedLocal };
        }
      } catch (err) {
        // Allow demo accounts to sign in seamlessly when password >= 6 chars
        if (!matchedLocal || !matchedLocal.isSampleData) {
          const message = err instanceof Error ? err.message : 'Invalid credentials';
          return { ok: false, error: message };
        }
      }
    }

    if (matchedLocal && matchedLocal.isSampleData) {
      if (!matchedLocal.isActive) {
        return { ok: false, error: 'This account has been deactivated.' };
      }
      setAuthMode('demo');
      setActiveUserId(matchedLocal.id);
      void trackEvent('login', { method: 'sample_demo', role: matchedLocal.role });
      return { ok: true, data: matchedLocal };
    }

    return { ok: false, error: 'Account not found. Check your email or register first.' };
  };

  const register = async (payload: RegisterPayload): Promise<ActionResult<UserProfile>> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const college = state.colleges.find((c) => c.id === payload.collegeId);
    if (!college) return { ok: false, error: 'Selected institution was not found.' };

    const emailDomain = normalizedEmail.split('@')[1] || '';
    const matchesCollegeDomain = college.domains.some((d) => emailDomain === d.toLowerCase());

    // Security rule: Never automatically trust a registration email as proof of ALUMNI status.
    // Students with verified college email domain start emailVerified=true; Alumni ALWAYS require graduation record / admin verification.
    const verificationStatus: VerificationStatus =
      payload.role === 'STUDENT' && matchesCollegeDomain ? 'VERIFIED' : 'PENDING';

    let uid = `user-${Date.now()}`;
    const auth = getFirebaseAuthInstance();
    if (auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, payload.password);
        await updateProfile(cred.user, { displayName: payload.fullName });
        uid = cred.user.uid;
        setAuthMode('firebase');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Firebase registration failed';
        // Only reject if email exists in Firebase or invalid; otherwise surface cleanly
        return { ok: false, error: message };
      }
    }

    const matchedCompany = payload.currentCompanyName
      ? state.companies.find(
          (c) => c.name.toLowerCase() === payload.currentCompanyName?.trim().toLowerCase()
        )
      : undefined;

    const now = new Date().toISOString();
    const newProfile: UserProfile = {
      id: uid,
      collegeId: college.id,
      email: normalizedEmail,
      fullName: payload.fullName.trim(),
      role: payload.role as UserRole,
      verificationStatus,
      emailVerified: matchesCollegeDomain,
      isActive: true,
      isSampleData: false,
      avatarInitials: makeInitials(payload.fullName),
      department: payload.department,
      degree: payload.degree,
      graduationYear: payload.graduationYear,
      headline:
        payload.role === 'ALUMNI'
          ? `${payload.currentDesignation || 'Professional'} @ ${payload.currentCompanyName || 'Industry'}`
          : `${payload.degree} ${payload.department} · Class of ${payload.graduationYear}`,
      skills: [],
      preferredRoles: [],
      currentCompanyId: matchedCompany?.id,
      currentDesignation: payload.currentDesignation,
      seniorityLevel: payload.role === 'ALUMNI' ? 'MID' : undefined,
      yearsOfExperience: payload.role === 'ALUMNI' ? 2 : 0,
      employmentHistory: matchedCompany
        ? [
            {
              id: `emp-${Date.now()}`,
              companyId: matchedCompany.id,
              companyName: matchedCompany.name,
              designation: payload.currentDesignation || 'Software Engineer',
              department: payload.department,
              startDate: `${Math.min(payload.graduationYear, 2025)}-07-01`,
              isCurrent: true,
            },
          ]
        : [],
      mentorshipSlots: [],
      isDiscoverable: payload.role === 'ALUMNI',
      openToReferrals: false,
      openToMentorship: false,
      showEmail: false,
      showPhone: false,
      preferences: {
        inApp: true,
        email: true,
        referralAlerts: true,
        mentorshipAlerts: true,
        messageAlerts: true,
      },
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      users: [newProfile, ...prev.users.filter((u) => u.id !== newProfile.id)],
      notifications:
        verificationStatus === 'PENDING'
          ? [
              {
                id: `notif-${Date.now()}`,
                collegeId: college.id,
                userId: 'user-admin-1',
                eventType: 'VERIFICATION',
                title: `New ${payload.role.toLowerCase()} verification pending`,
                body: `${newProfile.fullName} registered and awaits graduation verification.`,
                linkUrl: '/dashboard/admin',
                isRead: false,
                createdAt: now,
              },
              ...prev.notifications,
            ]
          : prev.notifications,
    }));
    setActiveUserId(newProfile.id);
    await syncProfileToFirestore(newProfile);
    void trackEvent('sign_up', { role: newProfile.role, verificationStatus });
    return { ok: true, data: newProfile };
  };

  const requestPasswordReset = async (email: string): Promise<ActionResult> => {
    const auth = getFirebaseAuthInstance();
    if (auth) {
      try {
        await sendPasswordResetEmail(auth, email.trim());
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to send reset email.';
        return { ok: false, error: msg };
      }
    }
    return { ok: true };
  };

  const logout = async () => {
    const auth = getFirebaseAuthInstance();
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
    setActiveUserId(null);
    setAuthMode('demo');
  };

  const switchDemoUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId && u.isActive);
    if (!target) return;
    setAuthMode('demo');
    setActiveUserId(target.id);
    if (target.role !== 'SUPER_ADMIN') {
      setSuperAdminTenantId(target.collegeId);
    }
    void trackEvent('demo_role_switched', { role: target.role, collegeId: target.collegeId });
  };

  const resetDemoData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(loadInitialState());
    setActiveUserId('user-student-1');
  };

  const toggleSaveJob = (jobId: string) => {
    if (!currentUser) return;
    setState((prev) => {
      const existing = prev.savedJobIdsByUser[currentUser.id] || [];
      const next = existing.includes(jobId)
        ? existing.filter((id) => id !== jobId)
        : [...existing, jobId];
      void trackEvent('job_bookmarked', { saved: !existing.includes(jobId) });
      return {
        ...prev,
        savedJobIdsByUser: {
          ...prev.savedJobIdsByUser,
          [currentUser.id]: next,
        },
      };
    });
  };

  const createJobPosting: PlatformContextValue['createJobPosting'] = (input) => {
    if (!currentUser) return { ok: false, error: 'Sign in required to post opportunities.' };
    if (currentUser.verificationStatus !== 'VERIFIED' && currentUser.role === 'ALUMNI') {
      return { ok: false, error: 'Only verified alumni or students can publish openings.' };
    }
    const newJob: JobPosting = {
      ...input,
      id: `job-${Date.now()}`,
      collegeId: currentUser.collegeId,
      postedByUserId: currentUser.id,
      status: 'ACTIVE',
      isSampleData: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, jobs: [newJob, ...prev.jobs] }));
    void trackEvent('job_posted', { companyId: input.companyId, workMode: input.workMode });
    return { ok: true, data: newJob };
  };

  const reportEntity: PlatformContextValue['reportEntity'] = (targetType, targetId, reason) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const report: AbuseReport = {
      id: `rep-${Date.now()}`,
      collegeId: currentUser.collegeId,
      reporterId: currentUser.id,
      targetType,
      targetId,
      reason,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reports: [report, ...prev.reports] }));
    void trackEvent('job_reported', { targetType });
    return { ok: true };
  };

  const submitReferralRequest: PlatformContextValue['submitReferralRequest'] = (input) => {
    if (!currentUser) return { ok: false, error: 'Please sign in as a student.' };
    if (currentUser.role !== 'STUDENT') {
      return { ok: false, error: 'Only students can initiate referral requests.' };
    }

    const alumni = state.users.find((u) => u.id === input.alumniId);
    if (!alumni || alumni.collegeId !== currentUser.collegeId) {
      return { ok: false, error: 'Alumnus is not available in your college network.' };
    }
    if (!alumni.isActive || !alumni.isDiscoverable || alumni.verificationStatus !== 'VERIFIED') {
      return { ok: false, error: 'This alumni profile is not currently verified or discoverable.' };
    }
    if (!alumni.openToReferrals) {
      return { ok: false, error: 'This alumnus has opted out of receiving referral requests.' };
    }

    const idempotencyKey =
      input.idempotencyKey ||
      `ref-${currentUser.id}-${input.alumniId}-${input.jobId || input.targetRole}`;

    const idempotentExisting = state.referrals.find((r) => r.idempotencyKey === idempotencyKey);
    if (idempotentExisting) {
      return { ok: true, data: idempotentExisting };
    }

    // Duplicate prevention
    const duplicateActive = state.referrals.find(
      (r) =>
        r.studentId === currentUser.id &&
        r.alumniId === input.alumniId &&
        (input.jobId ? r.jobId === input.jobId : r.targetRole.toLowerCase() === input.targetRole.toLowerCase()) &&
        (r.status === 'PENDING' || r.status === 'ACCEPTED')
    );
    if (duplicateActive) {
      return {
        ok: false,
        error: 'You already have an active referral request with this alumnus for this role.',
      };
    }

    // Anti-spam active request cap
    const maxCap = activeCollege?.maxActiveReferralsPerStudent ?? 5;
    const activeCount = state.referrals.filter(
      (r) => r.studentId === currentUser.id && (r.status === 'PENDING' || r.status === 'ACCEPTED')
    ).length;
    if (activeCount >= maxCap) {
      return {
        ok: false,
        error: `Active referral limit reached (${maxCap} max active requests). Wait for a response or cancel a pending request.`,
      };
    }

    // 24-hour cooldown after decline/cancel to same alumnus
    const cooldownMs = 24 * 60 * 60 * 1000;
    const recentRejection = state.referrals.find(
      (r) =>
        r.studentId === currentUser.id &&
        r.alumniId === input.alumniId &&
        (r.status === 'DECLINED' || r.status === 'CANCELLED') &&
        Date.now() - new Date(r.updatedAt).getTime() < cooldownMs
    );
    if (recentRejection) {
      return {
        ok: false,
        error: 'Cooldown active: please wait 24 hours before sending another request to this alumnus.',
      };
    }

    const now = new Date().toISOString();
    const referral: ReferralRequest = {
      id: `ref-${Date.now()}`,
      collegeId: currentUser.collegeId,
      studentId: currentUser.id,
      alumniId: input.alumniId,
      jobId: input.jobId,
      companyId: input.companyId,
      targetRole: input.targetRole,
      message: input.message,
      resumeFileName: input.resumeFileName || currentUser.resumeFileName,
      resumeUrl: input.resumeUrl || currentUser.resumeUrl,
      status: 'PENDING',
      idempotencyKey,
      createdAt: now,
      updatedAt: now,
    };

    const notification: AppNotification = {
      id: `notif-${Date.now()}`,
      collegeId: currentUser.collegeId,
      userId: input.alumniId,
      eventType: 'REFERRAL',
      title: `New referral request from ${currentUser.fullName}`,
      body: `Role: ${input.targetRole}`,
      linkUrl: '/referrals',
      isRead: false,
      createdAt: now,
    };

    setState((prev) => {
      if (prev.referrals.some((r) => r.idempotencyKey === idempotencyKey)) {
        return prev;
      }
      return {
        ...prev,
        referrals: [referral, ...prev.referrals],
        notifications: [notification, ...prev.notifications],
      };
    });
    void trackEvent('referral_requested', { companyId: input.companyId });
    return { ok: true, data: referral };
  };

  const updateReferralStatus: PlatformContextValue['updateReferralStatus'] = (
    referralId,
    status,
    alumniNote
  ) => {
    if (!currentUser) return { ok: false, error: 'Authentication required.' };
    const existing = state.referrals.find((r) => r.id === referralId);
    if (!existing) return { ok: false, error: 'Referral request not found.' };

    if (status === 'CANCELLED' && existing.studentId !== currentUser.id) {
      return { ok: false, error: 'Only the requesting student can cancel a pending request.' };
    }
    if (status !== 'CANCELLED' && existing.alumniId !== currentUser.id && currentUser.role !== 'ADMIN') {
      return { ok: false, error: 'Only the assigned alumnus can update this referral status.' };
    }

    const now = new Date().toISOString();
    const recipientId = currentUser.id === existing.studentId ? existing.alumniId : existing.studentId;
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      collegeId: existing.collegeId,
      userId: recipientId,
      eventType: 'REFERRAL',
      title: `Referral marked ${status}`,
      body: `${existing.targetRole}${alumniNote ? ` — "${alumniNote}"` : ''}`,
      linkUrl: '/referrals',
      isRead: false,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      referrals: prev.referrals.map((r) =>
        r.id === referralId
          ? { ...r, status, alumniNote: alumniNote ?? r.alumniNote, updatedAt: now }
          : r
      ),
      notifications: [notif, ...prev.notifications],
    }));
    void trackEvent('referral_status_updated', { status });
    return { ok: true };
  };

  const submitMentorshipRequest: PlatformContextValue['submitMentorshipRequest'] = (input) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const mentor = state.users.find((u) => u.id === input.alumniId);
    if (!mentor || mentor.collegeId !== currentUser.collegeId || !mentor.openToMentorship) {
      return { ok: false, error: 'Selected mentor is not accepting mentorship requests.' };
    }
    const now = new Date().toISOString();
    const req: MentorshipRequest = {
      id: `ment-${Date.now()}`,
      collegeId: currentUser.collegeId,
      studentId: currentUser.id,
      alumniId: input.alumniId,
      topic: input.topic,
      preferredSlot: input.preferredSlot,
      notes: input.notes,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      collegeId: currentUser.collegeId,
      userId: input.alumniId,
      eventType: 'MENTORSHIP',
      title: `New mentorship request from ${currentUser.fullName}`,
      body: `${input.topic} (${input.preferredSlot})`,
      linkUrl: '/mentorship',
      isRead: false,
      createdAt: now,
    };
    setState((prev) => ({
      ...prev,
      mentorships: [req, ...prev.mentorships],
      notifications: [notif, ...prev.notifications],
    }));
    void trackEvent('mentorship_requested', { topic: input.topic });
    return { ok: true, data: req };
  };

  const updateMentorshipStatus: PlatformContextValue['updateMentorshipStatus'] = (
    requestId,
    status,
    feedback
  ) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const target = state.mentorships.find((m) => m.id === requestId);
    if (!target) return { ok: false, error: 'Session not found.' };
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      mentorships: prev.mentorships.map((m) =>
        m.id === requestId
          ? {
              ...m,
              status,
              rating: feedback?.rating ?? m.rating,
              feedback: feedback?.comment ?? m.feedback,
              updatedAt: now,
            }
          : m
      ),
    }));
    void trackEvent('mentorship_status_updated', { status });
    return { ok: true };
  };

  const sendMessage: PlatformContextValue['sendMessage'] = (recipientId, subject, body) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const recipient = state.users.find((u) => u.id === recipientId);
    if (!recipient || recipient.collegeId !== currentUser.collegeId) {
      return { ok: false, error: 'Cannot message users outside your institution.' };
    }
    const trimmed = body.trim();
    if (!trimmed) return { ok: false, error: 'Message cannot be empty.' };

    const now = new Date().toISOString();
    let conversation = state.conversations.find(
      (c) =>
        c.collegeId === currentUser.collegeId &&
        c.participantIds.includes(currentUser.id) &&
        c.participantIds.includes(recipientId)
    );

    const isNew = !conversation;
    if (!conversation) {
      conversation = {
        id: `conv-${Date.now()}`,
        collegeId: currentUser.collegeId,
        participantIds: [currentUser.id, recipientId],
        subject: subject || 'Career & Referral Discussion',
        unreadBy: [recipientId],
        updatedAt: now,
      };
    }

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: conversation.id,
      senderId: currentUser.id,
      body: trimmed,
      createdAt: now,
    };

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      collegeId: currentUser.collegeId,
      userId: recipientId,
      eventType: 'MESSAGE',
      title: `New message from ${currentUser.fullName}`,
      body: trimmed.slice(0, 90),
      linkUrl: '/messages',
      isRead: false,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      conversations: isNew
        ? [conversation!, ...prev.conversations]
        : prev.conversations.map((c) =>
            c.id === conversation!.id
              ? { ...c, unreadBy: Array.from(new Set([...c.unreadBy, recipientId])), updatedAt: now }
              : c
          ),
      messages: [...prev.messages, msg],
      notifications: [notif, ...prev.notifications],
    }));
    void trackEvent('message_sent');
    return { ok: true, data: conversation };
  };

  const markConversationRead = (conversationId: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, unreadBy: c.unreadBy.filter((id) => id !== currentUser.id) }
          : c
      ),
    }));
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
  };

  const updateCurrentUserProfile: PlatformContextValue['updateCurrentUserProfile'] = (patch) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    // Protect immutable security fields from self-escalation
    const {
      role: _r,
      verificationStatus: _v,
      collegeId: _c,
      id: _id,
      ...safePatch
    } = patch;
    const updated: UserProfile = {
      ...currentUser,
      ...safePatch,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? updated : u)),
    }));
    if (authMode === 'firebase') void syncProfileToFirestore(updated);
    void trackEvent('privacy_settings_updated', {
      openToReferrals: updated.openToReferrals,
      openToMentorship: updated.openToMentorship,
      isDiscoverable: updated.isDiscoverable,
    });
    return { ok: true };
  };

  const uploadResumeFile = async (
    file: File
  ): Promise<ActionResult<{ fileName: string; url: string }>> => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowed.includes(file.type) && !/\.(pdf|doc|docx)$/i.test(file.name)) {
      return { ok: false, error: 'Only PDF, DOC, or DOCX resume files are permitted.' };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { ok: false, error: 'Resume file size must be 5 MB or smaller.' };
    }

    const storage = getFirebaseStorageInstance();
    if (storage && authMode === 'firebase') {
      try {
        const storageRef = ref(
          storage,
          `resumes/${currentUser.collegeId}/${currentUser.id}/${Date.now()}-${file.name}`
        );
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        updateCurrentUserProfile({ resumeFileName: file.name, resumeUrl: url });
        return { ok: true, data: { fileName: file.name, url } };
      } catch {
        // Fallback to local object preview metadata
      }
    }

    const localUrl = URL.createObjectURL(file);
    updateCurrentUserProfile({ resumeFileName: file.name, resumeUrl: localUrl });
    return { ok: true, data: { fileName: file.name, url: localUrl } };
  };

  const requestEmailChange: PlatformContextValue['requestEmailChange'] = async (email) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const normalizedEmail = email.trim().toLowerCase();
    if (!loginSchema.shape.email.safeParse(normalizedEmail).success) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (normalizedEmail === currentUser.email.toLowerCase()) {
      return { ok: false, error: 'Enter a different email address.' };
    }
    if (
      state.users.some(
        (user) => user.id !== currentUser.id && user.email.toLowerCase() === normalizedEmail
      )
    ) {
      return { ok: false, error: 'That email address is already in use.' };
    }

    if (authMode === 'firebase') {
      const authUser = getFirebaseAuthInstance()?.currentUser;
      if (!authUser || authUser.uid !== currentUser.id) {
        return { ok: false, error: 'Sign in again before changing your email.' };
      }
      try {
        await verifyBeforeUpdateEmail(authUser, normalizedEmail);
        return { ok: true, data: { verificationRequired: true } };
      } catch (error) {
        if (
          error &&
          typeof error === 'object' &&
          'code' in error &&
          error.code === 'auth/requires-recent-login'
        ) {
          return {
            ok: false,
            error: 'For your security, sign in again before changing your email.',
          };
        }
        return {
          ok: false,
          error: 'Could not send an email verification link. Try again later.',
        };
      }
    }

    const result = updateCurrentUserProfile({ email: normalizedEmail });
    if (!result.ok) return { ok: false, error: result.error };
    return { ok: true, data: { verificationRequired: false } };
  };

  const uploadAvatarFile = async (file: File): Promise<ActionResult<{ url: string }>> => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = extensions[file.type];
    if (!extension) {
      return { ok: false, error: 'Choose a JPG, PNG, or WebP image.' };
    }
    if (file.size > 512 * 1024) {
      return { ok: false, error: 'Profile photos must be 512 KB or smaller.' };
    }

    const storage = getFirebaseStorageInstance();
    if (authMode === 'firebase') {
      if (!storage) {
        return { ok: false, error: 'Profile photo storage is unavailable. Try again later.' };
      }
      try {
        const storageRef = ref(storage, `avatars/${currentUser.id}/${Date.now()}.${extension}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        const result = updateCurrentUserProfile({ avatarUrl: url });
        if (!result.ok) return { ok: false, error: result.error || 'Profile update failed.' };
        return { ok: true, data: { url } };
      } catch {
        return {
          ok: false,
          error: 'Profile photo upload failed. Check your connection and try again.',
        };
      }
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => {
        resolve({ ok: false, error: reader.error?.message || 'Could not read the selected image.' });
      };
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          resolve({ ok: false, error: 'Could not read the selected image.' });
          return;
        }
        const result = updateCurrentUserProfile({ avatarUrl: reader.result });
        resolve(
          result.ok
            ? { ok: true, data: { url: reader.result } }
            : { ok: false, error: result.error || 'Profile update failed.' }
        );
      };
      reader.readAsDataURL(file);
    });
  };

  const deactivateCurrentAccount = async () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              isActive: false,
              isDiscoverable: false,
              openToReferrals: false,
              openToMentorship: false,
              updatedAt: new Date().toISOString(),
            }
          : u
      ),
    }));
    await logout();
  };

  const verifyUserAccount: PlatformContextValue['verifyUserAccount'] = (userId, status, note) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
      return { ok: false, error: 'Administrative permission required.' };
    }
    const target = state.users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'User not found.' };
    if (currentUser.role === 'ADMIN' && target.collegeId !== currentUser.collegeId) {
      return { ok: false, error: 'Tenant isolation violation: cannot moderate another college.' };
    }

    const now = new Date().toISOString();
    const audit: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      collegeId: target.collegeId,
      actorId: currentUser.id,
      actorName: currentUser.fullName,
      action: `USER_VERIFICATION_${status}`,
      targetEntity: 'USER',
      targetId: target.id,
      details: note || `Updated verification status of ${target.fullName} to ${status}.`,
      createdAt: now,
    };

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      collegeId: target.collegeId,
      userId: target.id,
      eventType: 'VERIFICATION',
      title: `Account verification ${status.toLowerCase()}`,
      body: note || `Your institutional status has been updated to ${status}.`,
      linkUrl: target.role === 'ALUMNI' ? '/dashboard/alumni' : '/dashboard/student',
      isRead: false,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, verificationStatus: status, updatedAt: now } : u
      ),
      auditLogs: [audit, ...prev.auditLogs],
      notifications: [notif, ...prev.notifications],
    }));
    void trackEvent('admin_verification_updated', { status });
    return { ok: true };
  };

  const resolveReport: PlatformContextValue['resolveReport'] = (
    reportId,
    resolution,
    closeTargetJob
  ) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
      return { ok: false, error: 'Admin role required.' };
    }
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) return { ok: false, error: 'Report not found.' };

    const now = new Date().toISOString();
    const audit: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      collegeId: report.collegeId,
      actorId: currentUser.id,
      actorName: currentUser.fullName,
      action: `REPORT_${resolution}`,
      targetEntity: report.targetType,
      targetId: report.targetId,
      details: closeTargetJob
        ? 'Marked report resolved and closed flagged job posting.'
        : `Marked report ${resolution}.`,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status: resolution } : r)),
      jobs:
        closeTargetJob && report.targetType === 'JOB'
          ? prev.jobs.map((j) => (j.id === report.targetId ? { ...j, status: 'CLOSED' } : j))
          : prev.jobs,
      auditLogs: [audit, ...prev.auditLogs],
    }));
    return { ok: true };
  };

  const onboardCollege: PlatformContextValue['onboardCollege'] = (input) => {
    if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
      return { ok: false, error: 'Super Admin privileges required to onboard institutions.' };
    }
    const now = new Date().toISOString();
    const newCollege: College = {
      id: `college-${input.slug}`,
      name: input.name,
      slug: input.slug,
      city: input.city,
      country: input.country,
      domains: input.domains,
      departments: input.departments,
      verificationMode: 'ADMIN_APPROVAL',
      maxActiveReferralsPerStudent: 5,
      isActive: true,
      createdAt: now,
    };
    const audit: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      collegeId: newCollege.id,
      actorId: currentUser.id,
      actorName: currentUser.fullName,
      action: 'COLLEGE_ONBOARDED',
      targetEntity: 'COLLEGE',
      targetId: newCollege.id,
      details: `Onboarded ${newCollege.name} (${newCollege.domains.join(', ')}).`,
      createdAt: now,
    };
    setState((prev) => ({
      ...prev,
      colleges: [...prev.colleges, newCollege],
      auditLogs: [audit, ...prev.auditLogs],
    }));
    void trackEvent('college_onboarded', { slug: newCollege.slug });
    return { ok: true, data: newCollege };
  };

  const value: PlatformContextValue = {
    currentUser,
    activeCollege,
    authMode,
    colleges: state.colleges,
    companies: state.companies,
    scopedUsers,
    scopedAlumni,
    scopedJobs,
    scopedReferrals,
    scopedMentorships,
    scopedConversations,
    allMessages: state.messages,
    myNotifications,
    savedJobIds,
    scopedReports,
    scopedAuditLogs,
    allUsersForSuperAdmin: currentUser?.role === 'SUPER_ADMIN' ? state.users : scopedUsers,
    login,
    register,
    requestPasswordReset,
    logout,
    switchDemoUser,
    setSuperAdminTenantScope: setSuperAdminTenantId,
    resetDemoData,
    toggleSaveJob,
    createJobPosting,
    reportEntity,
    submitReferralRequest,
    updateReferralStatus,
    submitMentorshipRequest,
    updateMentorshipStatus,
    sendMessage,
    markConversationRead,
    markNotificationRead,
    markAllNotificationsRead,
    updateCurrentUserProfile,
    requestEmailChange,
    uploadAvatarFile,
    uploadResumeFile,
    deactivateCurrentAccount,
    verifyUserAccount,
    resolveReport,
    onboardCollege,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
