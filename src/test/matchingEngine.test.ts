import { describe, expect, it } from 'vitest';
import {
  extractOpportunityFromText,
  rankAlumniForOpportunity,
} from '@/modules/matcher/matchingEngine';
import { SEED_COMPANIES, SEED_USERS } from '@/store/seedData';

describe('Intelligent Opportunity-to-Alumni Matching Engine', () => {
  it('extracts company, role, skills, location, and min experience deterministically', () => {
    const jd =
      'Amazon is hiring a Senior Backend Engineer in Bengaluru with 4+ years experience in Java, AWS, Distributed Systems, and Kubernetes.';
    const extracted = extractOpportunityFromText(jd, 'https://amazon.jobs/123', SEED_COMPANIES);

    expect(extracted.companyName).toBe('Amazon');
    expect(extracted.matchedCompanyId).toBe('comp-amazon');
    expect(extracted.role).toMatch(/Backend Engineer/i);
    expect(extracted.skills).toEqual(
      expect.arrayContaining(['Java', 'AWS', 'Distributed Systems', 'Kubernetes'])
    );
    expect(extracted.minYears).toBe(4);
    expect(extracted.location).toBe('Bengaluru');
  });

  it('ranks same-company, skill-matched, referral-open verified alumni highest and excludes pending/unverified users', () => {
    const nexalumAlumni = SEED_USERS.filter(
      (u) => u.collegeId === 'college-nit-demo' && u.role === 'ALUMNI'
    );
    const extracted = extractOpportunityFromText(
      'Amazon Software Development Engineer in Java, AWS, System Design, Docker',
      '',
      SEED_COMPANIES
    );

    const ranked = rankAlumniForOpportunity(extracted, nexalumAlumni, SEED_COMPANIES);

    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked[0].alumni.id).toBe('user-alumni-1');
    expect(ranked[0].reasons.some((r) => r.includes('Amazon'))).toBe(true);
    // Pending verification user must never appear in rankings
    expect(ranked.some((r) => r.alumni.id === 'user-alumni-pending')).toBe(false);
  });
});
