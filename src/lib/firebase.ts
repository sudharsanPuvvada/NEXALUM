import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics';
import { firebaseConfig, isFirebaseEnabled } from './firebaseConfig';

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firestoreDb: Firestore | null = null;
let firebaseStorage: FirebaseStorage | null = null;
let firebaseAnalytics: Analytics | null = null;
let analyticsInitPromise: Promise<Analytics | null> | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseEnabled) return null;
  if (!firebaseApp) {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return firebaseApp;
}

export function getFirebaseAuthInstance(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firebaseAuth) {
    firebaseAuth = getAuth(app);
  }
  return firebaseAuth;
}

export function getFirestoreInstance(): Firestore | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firestoreDb) {
    firestoreDb = getFirestore(app);
  }
  return firestoreDb;
}

export function getFirebaseStorageInstance(): FirebaseStorage | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firebaseStorage) {
    firebaseStorage = getStorage(app);
  }
  return firebaseStorage;
}

export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined' || !isFirebaseEnabled) return null;
  if (firebaseAnalytics) return firebaseAnalytics;
  if (!analyticsInitPromise) {
    analyticsInitPromise = (async () => {
      try {
        const supported = await isAnalyticsSupported();
        if (!supported) return null;
        const app = getFirebaseApp();
        if (!app) return null;
        firebaseAnalytics = getAnalytics(app);
        return firebaseAnalytics;
      } catch {
        return null;
      }
    })();
  }
  return analyticsInitPromise;
}

export function getFirebaseDiagnostics() {
  return {
    enabled: isFirebaseEnabled,
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    measurementId: firebaseConfig.measurementId,
    analyticsInitialized: Boolean(firebaseAnalytics),
  };
}
