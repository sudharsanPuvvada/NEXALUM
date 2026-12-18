export type UserRole = 'STUDENT' | 'ALUMNI' | 'ADMIN' | 'SUPER_ADMIN';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type SeniorityLevel =
  | 'JUNIOR'
  | 'MID'
  | 'SENIOR'
  | 'STAFF_LEAD'
  | 'MANAGER'
  | 'DIRECTOR_VP';
export type WorkMode = 'ONSITE' | 'HYBRID' | 'REMOTE';
export type JobStatus = 'ACTIVE' | 'EXPIRED' | 'CLOSED';
export type ReferralStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'REFERRED'
  | 'COMPLETED'
  | 'CANCELLED';
export type MentorshipStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface College {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  domains: string[];
  departments: string[];
  verificationMode: 'ADMIN_APPROVAL' | 'GRADUATION_RECORD_OR_ADMIN';
  maxActiveReferralsPerStudent: number;
  isActive: boolean;
  createdAt: string;
}

export interface EmploymentRecord {
  id: string;
  companyId: string;
  companyName: string;
  designation: string;
  department: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  summary?: string;
}

export interface MentorshipSlot {
  id: string;
  dayOfWeek: string;
  timeSlot: string;
  expertiseTopic: string;
  isBooked: boolean;
}

export interface NotificationPreferences {
  inApp: boolean;
  email: boolean;
  referralAlerts: boolean;
  mentorshipAlerts: boolean;
  messageAlerts: boolean;
}

export interface UserProfile {
  id: string;
  collegeId: string;
  email: string;
  phone?: string;
  fullName: string;
  role: UserRole;
  verificationStatus: VerificationStatus;
  emailVerified: boolean;
  isActive: boolean;
  isSampleData?: boolean;
  avatarInitials: string;
  avatarUrl?: string;
  department: string;
  degree: string;
  graduationYear: number;
  headline?: string;
  bio?: string;
  skills: string[];
  preferredRoles?: string[];
  resumeFileName?: string;
  resumeUrl?: string;
  currentCompanyId?: string;
  currentDesignation?: string;
  seniorityLevel?: SeniorityLevel;
  yearsOfExperience?: number;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  employmentHistory: EmploymentRecord[];
  mentorshipSlots: MentorshipSlot[];
  isDiscoverable: boolean;
  openToReferrals: boolean;
  openToMentorship: boolean;
  showEmail: boolean;
  showPhone: boolean;
  preferences: NotificationPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  industry: string;
  website: string;
  headquarters: string;
  description: string;
  shortCode: string;
  accentColor: string;
}

export interface JobPosting {
  id: string;
  collegeId: string;
  companyId: string;
  postedByUserId: string;
  title: string;
  description: string;
  location: string;
  workMode: WorkMode;
  experienceMin: number;
  experienceMax: number;
  skills: string[];
  externalUrl?: string;
  applicationDeadline: string;
  status: JobStatus;
  isSampleData?: boolean;
  createdAt: string;
}

export interface ReferralRequest {
  id: string;
  collegeId: string;
  studentId: string;
  alumniId: string;
  jobId?: string;
  companyId: string;
  targetRole: string;
  message: string;
  resumeFileName?: string;
  resumeUrl?: string;
  status: ReferralStatus;
  alumniNote?: string;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface MentorshipRequest {
  id: string;
  collegeId: string;
  studentId: string;
  alumniId: string;
  topic: string;
  preferredSlot: string;
  notes: string;
  status: MentorshipStatus;
  rating?: number;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  collegeId: string;
  participantIds: string[];
  subject: string;
  unreadBy: string[];
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  collegeId: string;
  userId: string;
  eventType: 'REFERRAL' | 'MENTORSHIP' | 'MESSAGE' | 'VERIFICATION' | 'SYSTEM';
  title: string;
  body: string;
  linkUrl: string;
  isRead: boolean;
  createdAt: string;
}

export interface AbuseReport {
  id: string;
  collegeId: string;
  reporterId: string;
  targetType: 'JOB' | 'PROFILE';
  targetId: string;
  reason: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  collegeId: string;
  actorId: string;
  actorName: string;
  action: string;
  targetEntity: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface ExtractedJobOpportunity {
  companyName: string;
  matchedCompanyId?: string;
  role: string;
  skills: string[];
  minYears: number;
  location: string;
  mode: 'deterministic' | 'ai-assisted';
}

export interface AlumniMatchResult {
  alumni: UserProfile;
  company?: Company;
  relevanceScore: number;
  tier: 'HIGH_RELEVANCE' | 'STRONG_MATCH' | 'MODERATE_MATCH';
  reasons: string[];
}
