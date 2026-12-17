import type {
  AlumniMatchResult,
  Company,
  ExtractedJobOpportunity,
  UserProfile,
} from '@/types/domain';

const KNOWN_SKILLS = [
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Node.js',
  'Java',
  'Spring Boot',
  'Python',
  'Go',
  'Kubernetes',
  'Docker',
  'AWS',
  'Azure',
  'GCP',
  'PostgreSQL',
  'DynamoDB',
  'MongoDB',
  'Redis',
  'GraphQL',
  'Kafka',
  'Microservices',
  'System Design',
  'Machine Learning',
  'PyTorch',
  'TensorFlow',
  'SQL',
  'Tailwind CSS',
  'C++',
  'Distributed Systems',
  'Architecture',
];

export function extractOpportunityFromText(
  jobText: string,
  jobUrl: string,
  companies: Company[]
): ExtractedJobOpportunity {
  const combined = `${jobText} ${jobUrl}`.trim();
  const lower = combined.toLowerCase();

  const matchedCompany = companies.find(
    (c) => lower.includes(c.name.toLowerCase()) || lower.includes(c.slug.toLowerCase())
  );

  const roleMatch = jobText.match(
    /(Senior|Staff|Lead|Principal|Associate|Junior)?\s*(Software Development Engineer|Software Engineer|Backend Engineer|Frontend Engineer|Full[- ]Stack Engineer|Data Scientist|Machine Learning Engineer|Product Manager|Platform Reliability Engineer|DevOps Engineer|Cloud Engineer|SDE[-\s]?[123I]+|Engineering Manager)/i
  );

  const role = roleMatch ? roleMatch[0].trim() : 'Software Engineer';

  const skills = KNOWN_SKILLS.filter((skill) => lower.includes(skill.toLowerCase()));

  const expMatch = jobText.match(/(\d+)\+?\s*(?:to|-)?\s*(\d+)?\s*years?/i);
  const minYears = expMatch ? Number(expMatch[1]) : lower.includes('senior') ? 4 : 0;

  const locationMatch = jobText.match(
    /\b(Bengaluru|Bangalore|Hyderabad|Seattle|San Francisco|New York|Austin|Remote|Pune|Chennai|London)\b/i
  );

  return {
    companyName: matchedCompany?.name || inferCompanyNameFallback(jobText, jobUrl),
    matchedCompanyId: matchedCompany?.id,
    role,
    skills: skills.length > 0 ? skills : ['System Design', 'Problem Solving'],
    minYears,
    location: locationMatch ? locationMatch[0] : 'Hybrid / Flexible',
    mode: 'deterministic',
  };
}

function inferCompanyNameFallback(jobText: string, jobUrl: string): string {
  const atMatch = jobText.match(/\bat\s+([A-Z][A-Za-z0-9&.\s]{1,28})/);
  if (atMatch) return atMatch[1].trim().split(/[,\n]/)[0];
  if (jobUrl) {
    try {
      const host = new URL(jobUrl).hostname.replace(/^www\.|^careers\.|^jobs\./, '');
      const part = host.split('.')[0];
      if (part) return part.charAt(0).toUpperCase() + part.slice(1);
    } catch {
      // ignore invalid url
    }
  }
  return 'Unmatched Company';
}

export function rankAlumniForOpportunity(
  extracted: ExtractedJobOpportunity,
  verifiedAlumni: UserProfile[],
  companies: Company[]
): AlumniMatchResult[] {
  const companyMap = new Map(companies.map((c) => [c.id, c]));
  const targetRoleWords = extracted.role
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const targetSkillsLower = extracted.skills.map((s) => s.toLowerCase());

  const results: AlumniMatchResult[] = verifiedAlumni
    .filter((a) => a.isActive && a.isDiscoverable && a.verificationStatus === 'VERIFIED')
    .map((alumni) => {
      let score = 0;
      const reasons: string[] = [];
      const company = alumni.currentCompanyId ? companyMap.get(alumni.currentCompanyId) : undefined;

      // 1. Company match (40 pts)
      if (
        (extracted.matchedCompanyId && alumni.currentCompanyId === extracted.matchedCompanyId) ||
        (company && company.name.toLowerCase() === extracted.companyName.toLowerCase())
      ) {
        score += 40;
        reasons.push(`Currently works at ${company?.name || extracted.companyName}`);
      } else if (
        alumni.employmentHistory.some(
          (emp) =>
            emp.companyId === extracted.matchedCompanyId ||
            emp.companyName.toLowerCase() === extracted.companyName.toLowerCase()
        )
      ) {
        score += 22;
        reasons.push(`Previously worked at ${extracted.companyName}`);
      }

      // 2. Role similarity (20 pts)
      const designationLower = `${alumni.currentDesignation || ''} ${alumni.headline || ''}`.toLowerCase();
      const matchedRoleWords = targetRoleWords.filter((w) => designationLower.includes(w));
      if (matchedRoleWords.length > 0) {
        score += Math.min(20, matchedRoleWords.length * 8);
        reasons.push(`Aligned role: ${alumni.currentDesignation || 'Engineering'}`);
      }

      // 3. Technical skill overlap (25 pts)
      const alumniSkillsLower = alumni.skills.map((s) => s.toLowerCase());
      const overlappingSkills = extracted.skills.filter((skill) =>
        alumniSkillsLower.includes(skill.toLowerCase())
      );
      if (overlappingSkills.length > 0) {
        const ratio = overlappingSkills.length / Math.max(1, targetSkillsLower.length);
        score += Math.round(ratio * 25);
        reasons.push(
          `Matches ${overlappingSkills.length}/${extracted.skills.length} required skills (${overlappingSkills
            .slice(0, 4)
            .join(', ')})`
        );
      }

      // 4. Experience & seniority relevance (10 pts)
      const exp = alumni.yearsOfExperience ?? 0;
      if (exp >= Math.max(1, extracted.minYears)) {
        score += 10;
        reasons.push(`${exp}+ yrs industry experience`);
      }

      // 5. Explicit willingness to help (15 pts)
      if (alumni.openToReferrals) {
        score += 10;
        reasons.push('Explicitly open to referral requests');
      }
      if (alumni.openToMentorship) {
        score += 5;
        reasons.push('Available for mentorship guidance');
      }

      const clampedScore = Math.min(100, score);
      const tier: AlumniMatchResult['tier'] =
        clampedScore >= 70
          ? 'HIGH_RELEVANCE'
          : clampedScore >= 45
            ? 'STRONG_MATCH'
            : 'MODERATE_MATCH';

      return {
        alumni,
        company,
        relevanceScore: clampedScore,
        tier,
        reasons:
          reasons.length > 0
            ? reasons
            : ['Verified alumni within your institution network'],
      };
    })
    .filter((item) => item.relevanceScore > 10)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  return results;
}
