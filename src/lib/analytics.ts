import { logEvent as firebaseLogEvent } from 'firebase/analytics';
import { track as vercelTrack } from '@vercel/analytics';
import { initFirebaseAnalytics, getFirebaseDiagnostics } from './firebase';

export type AnalyticsEventName =
  | 'page_view'
  | 'login'
  | 'sign_up'
  | 'demo_role_switched'
  | 'company_viewed'
  | 'alumni_searched'
  | 'alumni_profile_viewed'
  | 'job_viewed'
  | 'job_posted'
  | 'job_bookmarked'
  | 'job_reported'
  | 'referral_requested'
  | 'referral_status_updated'
  | 'mentorship_requested'
  | 'mentorship_status_updated'
  | 'matcher_executed'
  | 'message_sent'
  | 'admin_verification_updated'
  | 'college_onboarded'
  | 'privacy_settings_updated';

export interface TelemetryLogEntry {
  id: string;
  event: AnalyticsEventName;
  properties: Record<string, string | number | boolean>;
  timestamp: string;
  providers: {
    firebase: boolean;
    vercel: boolean;
  };
}

const recentTelemetryBuffer: TelemetryLogEntry[] = [];
const MAX_BUFFER = 50;

export const isVercelAnalyticsEnabled =
  import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS !== 'false';

function sanitizeProperties(
  props?: Record<string, string | number | boolean | undefined>
): Record<string, string | number | boolean> {
  if (!props) return {};
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(props)) {
    if (val === undefined || val === null) continue;
    // Strip accidental PII keys
    const lower = key.toLowerCase();
    if (lower.includes('email') || lower.includes('phone') || lower.includes('password')) continue;
    clean[key] = val;
  }
  return clean;
}

/**
 * Unified telemetry dispatcher for both Firebase Analytics (GA4) and Vercel Analytics.
 * Never logs PII (emails, phone numbers, resumes).
 */
export async function trackEvent(
  event: AnalyticsEventName,
  rawProps?: Record<string, string | number | boolean | undefined>
): Promise<void> {
  const properties = sanitizeProperties(rawProps);
  let firebaseSent = false;
  let vercelSent = false;

  try {
    const analytics = await initFirebaseAnalytics();
    if (analytics) {
      firebaseLogEvent(analytics, event as string, properties);
      firebaseSent = true;
    }
  } catch {
    // Graceful no-op in unsupported/offline/test environments
  }

  try {
    if (isVercelAnalyticsEnabled && typeof window !== 'undefined') {
      vercelTrack(event, properties);
      vercelSent = true;
    }
  } catch {
    // Graceful no-op
  }

  recentTelemetryBuffer.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    event,
    properties,
    timestamp: new Date().toISOString(),
    providers: { firebase: firebaseSent, vercel: vercelSent },
  });
  if (recentTelemetryBuffer.length > MAX_BUFFER) {
    recentTelemetryBuffer.length = MAX_BUFFER;
  }
}

export function trackPageView(path: string, title?: string): void {
  void trackEvent('page_view', {
    page_path: path,
    page_title: title || (typeof document !== 'undefined' ? document.title : 'AlumniBridge'),
  });
}

export function getAnalyticsDiagnostics() {
  return {
    firebase: getFirebaseDiagnostics(),
    vercel: {
      enabled: isVercelAnalyticsEnabled,
      speedInsightsEnabled: isVercelAnalyticsEnabled,
    },
    recentEvents: [...recentTelemetryBuffer],
  };
}
