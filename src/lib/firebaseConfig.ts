/**
 * Public Firebase Web SDK configuration for AlumniBridge (NEXALUM).
 * Environment variables (VITE_FIREBASE_*) override these defaults when set in Vercel or .env.local.
 * Note: Firebase Web API keys are public project identifiers; security is enforced by Firestore & Storage Security Rules.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAxDnZpU79DmtoBUkKN3ICUMAWJOqrw1WE',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'nexalum-5aae5.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'nexalum-5aae5',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'nexalum-5aae5.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '82099326089',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:82099326089:web:32afd2a6ec2f9bdad4ca58',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-1FD8Z9VJ4N',
};

export const isFirebaseEnabled =
  import.meta.env.VITE_ENABLE_FIREBASE !== 'false' && Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
