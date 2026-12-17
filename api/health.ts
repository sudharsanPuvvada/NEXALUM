interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(200).json({
    status: 'ok',
    service: 'nexalum-alumnibridge',
    timestamp: new Date().toISOString(),
    features: {
      firebaseProjectId: process.env.VITE_FIREBASE_PROJECT_ID || 'nexalum-5aae5',
      firebaseAnalyticsId: process.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-1FD8Z9VJ4N',
      vercelAnalytics: true,
      aiExtractionEnabled: Boolean(process.env.OPENAI_API_KEY),
    },
  });
}
