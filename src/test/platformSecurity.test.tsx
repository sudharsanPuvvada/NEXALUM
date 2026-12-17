import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { PlatformProvider, usePlatform } from '@/store/platformStore';

const wrapper = ({ children }: { children: ReactNode }) => (
  <PlatformProvider>{children}</PlatformProvider>
);

describe('Security, Tenant Isolation & Referral Workflow Rules', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('enforces college-level tenant isolation (excludes Pacific State alumni from Nexalum Institute)', () => {
    const { result } = renderHook(() => usePlatform(), { wrapper });

    expect(result.current.activeCollege?.id).toBe('college-nit-demo');
    expect(
      result.current.scopedAlumni.some((a) => a.id === 'user-other-college-alumni')
    ).toBe(false);
    // Also excludes unverified pending alumni
    expect(result.current.scopedAlumni.some((a) => a.id === 'user-alumni-pending')).toBe(false);
  });

  it('prevents duplicate referral requests and honors idempotency keys', () => {
    const { result } = renderHook(() => usePlatform(), { wrapper });

    // Seed already has active referral for user-alumni-1 & job-1
    let duplicateRes;
    act(() => {
      duplicateRes = result.current.submitReferralRequest({
        alumniId: 'user-alumni-1',
        companyId: 'comp-amazon',
        jobId: 'job-1',
        targetRole: 'Software Development Engineer I (Backend & AWS)',
        message: 'Checking duplicate referral protection with detailed message.',
      });
    });

    expect((duplicateRes as unknown as { ok: boolean; error?: string }).ok).toBe(false);
    expect((duplicateRes as unknown as { ok: boolean; error?: string }).error).toMatch(
      /already have an active referral/i
    );

    // Idempotency key returns the exact same record without creating a duplicate
    const beforeCount = result.current.scopedReferrals.length;
    let idempotentRes;
    act(() => {
      idempotentRes = result.current.submitReferralRequest({
        alumniId: 'user-alumni-2',
        companyId: 'comp-microsoft',
        jobId: 'job-2',
        targetRole: 'Backend Software Engineer — Azure Data Platform',
        message: 'First submission with idempotency key for Azure Data Platform.',
        idempotencyKey: 'unique-idem-key-101',
      });
      result.current.submitReferralRequest({
        alumniId: 'user-alumni-2',
        companyId: 'comp-microsoft',
        jobId: 'job-2',
        targetRole: 'Backend Software Engineer — Azure Data Platform',
        message: 'First submission with idempotency key for Azure Data Platform.',
        idempotencyKey: 'unique-idem-key-101',
      });
    });

    expect((idempotentRes as unknown as { ok: boolean }).ok).toBe(true);
    expect(result.current.scopedReferrals.length).toBe(beforeCount + 1);
  });

  it('blocks referral requests to alumni who opted out of referrals', () => {
    const { result } = renderHook(() => usePlatform(), { wrapper });
    let res;
    act(() => {
      // user-alumni-4 (Kabir Mehta) has openToReferrals = false
      res = result.current.submitReferralRequest({
        alumniId: 'user-alumni-4',
        companyId: 'comp-google',
        targetRole: 'ML Engineer',
        message: 'Attempting to message an alumnus who paused referrals.',
      });
    });
    expect((res as unknown as { ok: boolean; error?: string }).ok).toBe(false);
    expect((res as unknown as { error?: string }).error).toMatch(/opted out/i);
  });

  it('rejects insecure or oversized resume uploads', async () => {
    const { result } = renderHook(() => usePlatform(), { wrapper });
    const badFile = new File(['alert(1)'], 'malicious.exe', {
      type: 'application/x-msdownload',
    });

    const uploadRes = await result.current.uploadResumeFile(badFile);
    expect(uploadRes.ok).toBe(false);
    expect(uploadRes.error).toMatch(/Only PDF, DOC, or DOCX/i);
  });

  it('blocks non-admin roles from verifying accounts and records audit log for admins', () => {
    const { result } = renderHook(() => usePlatform(), { wrapper });

    // Currently logged in as Student
    let studentVerify;
    act(() => {
      studentVerify = result.current.verifyUserAccount('user-alumni-pending', 'VERIFIED');
    });
    expect((studentVerify as unknown as { ok: boolean }).ok).toBe(false);

    // Switch to College Admin
    act(() => {
      result.current.switchDemoUser('user-admin-1');
    });

    let adminVerify;
    act(() => {
      adminVerify = result.current.verifyUserAccount(
        'user-alumni-pending',
        'VERIFIED',
        'Verified via graduation database'
      );
    });
    expect((adminVerify as unknown as { ok: boolean }).ok).toBe(true);
    expect(
      result.current.scopedAlumni.some((a) => a.id === 'user-alumni-pending')
    ).toBe(true);
    expect(result.current.scopedAuditLogs[0].action).toBe('USER_VERIFICATION_VERIFIED');
  });
});
