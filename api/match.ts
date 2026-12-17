interface VercelReq {
  method?: string;
  body?: {
    jobText?: string;
    jobUrl?: string;
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (payload: unknown) => void;
}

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
  'GCP',
  'PostgreSQL',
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
];

const KNOWN_COMPANIES = [
  'Amazon',
  'Microsoft',
  'Google',
  'Stripe',
  'Atlassian',
  'Uber',
  'Flipkart',
  'Razorpay',
  'Swiggy',
  'Adobe',
];

function extractDeterministic(jobText: string, jobUrl?: string) {
  const combined = `${jobText} ${jobUrl || ''}`;
  const lower = combined.toLowerCase();

  const company =
    KNOWN_COMPANIES.find((c) => lower.includes(c.toLowerCase())) || 'Unknown Company';

  const roleMatch = jobText.match(
    /(Senior|Staff|Lead|Principal|Associate|Junior)?\s*(Software Engineer|Backend Engineer|Frontend Engineer|Full Stack Engineer|Full-Stack Engineer|Data Scientist|Machine Learning Engineer|Product Manager|DevOps Engineer|Cloud Engineer|SDE[-\s]?[123I]+|Engineering Manager)/i
  );
  const role = roleMatch ? roleMatch[0].trim() : 'Software Engineer';

  const skills = KNOWN_SKILLS.filter((skill) => lower.includes(skill.toLowerCase()));

  const expMatch = jobText.match(/(\d+)\+?\s*(?:to|-)?\s*(\d+)?\s*years?/i);
  const minYears = expMatch ? Number(expMatch[1]) : lower.includes('senior') ? 4 : 0;

  const locationMatch = jobText.match(
    /\b(Bengaluru|Bangalore|Hyderabad|Seattle|San Francisco|New York|Austin|Remote|Pune|Chennai|London)\b/i
  );
  const location = locationMatch ? locationMatch[0] : 'Flexible / Remote';

  return {
    company,
    role,
    skills: skills.length > 0 ? skills : ['System Design', 'Problem Solving'],
    minYears,
    location,
    mode: 'deterministic',
  };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const jobText = req.body?.jobText || '';
  const jobUrl = req.body?.jobUrl || '';

  if (!jobText.trim() && !jobUrl.trim()) {
    return res.status(400).json({ error: 'Provide either jobText or jobUrl.' });
  }

  const extracted = extractDeterministic(jobText, jobUrl);
  return res.status(200).json({ extracted });
}
