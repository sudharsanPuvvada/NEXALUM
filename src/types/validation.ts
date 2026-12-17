import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(100),
    email: z.string().trim().email('Enter a valid institutional or personal email'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
    role: z.enum(['STUDENT', 'ALUMNI']),
    collegeId: z.string().min(1, 'Select your institution'),
    department: z.string().min(2, 'Department is required'),
    degree: z.string().min(2, 'Degree is required'),
    graduationYear: z.coerce.number().int().min(1980).max(2034),
    currentCompanyName: z.string().optional(),
    currentDesignation: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const jobPostingSchema = z.object({
  companyId: z.string().min(1, 'Select a company'),
  title: z.string().trim().min(3, 'Job title must be at least 3 characters').max(150),
  description: z.string().trim().min(20, 'Provide a meaningful job description (min 20 chars)').max(4000),
  location: z.string().trim().min(2, 'Location is required'),
  workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']),
  experienceMin: z.coerce.number().int().min(0).max(25),
  experienceMax: z.coerce.number().int().min(0).max(30),
  skillsInput: z.string().trim().min(2, 'Add at least one skill (comma-separated)'),
  externalUrl: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), 'Enter a valid http(s) URL'),
  applicationDeadline: z.string().min(1, 'Application deadline is required'),
});

export const referralRequestSchema = z.object({
  alumniId: z.string().min(1, 'Select an alumnus'),
  companyId: z.string().min(1, 'Company is required'),
  jobId: z.string().optional(),
  targetRole: z.string().trim().min(2, 'Target role is required'),
  message: z
    .string()
    .trim()
    .min(25, 'Write a concise, personalized note (at least 25 characters)')
    .max(1200, 'Keep your message under 1200 characters'),
  resumeFileName: z.string().optional(),
});

export const mentorshipRequestSchema = z.object({
  alumniId: z.string().min(1, 'Select a mentor'),
  topic: z.string().trim().min(4, 'Topic is required').max(150),
  preferredSlot: z.string().min(1, 'Select an available time slot'),
  notes: z.string().trim().min(10, 'Share brief context for the session (min 10 chars)').max(800),
});

export const reportSchema = z.object({
  reason: z.string().trim().min(10, 'Please explain the issue (min 10 characters)').max(500),
});

export const collegeOnboardSchema = z.object({
  name: z.string().trim().min(3, 'Institution name is required'),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
  city: z.string().trim().min(2, 'City is required'),
  country: z.string().trim().min(2, 'Country is required'),
  domainsInput: z.string().trim().min(3, 'Provide at least one college email domain'),
  departmentsInput: z.string().trim().min(2, 'Provide comma-separated departments'),
});
