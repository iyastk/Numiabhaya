/**
 * Firebase is loaded on demand: the SDK is only downloaded when the project is
 * configured, so it never weighs down the first page load.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let pending = null;

async function load() {
  const [appSdk, authSdk, firestore, storageSdk] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore'),
    import('firebase/storage'),
  ]);
  const app = appSdk.getApps().length > 0 ? appSdk.getApp() : appSdk.initializeApp(firebaseConfig);

  if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
    import('firebase/analytics').then(async (a) => {
      if (await a.isSupported()) a.getAnalytics(app);
    });
  }

  return {
    authSdk,
    firestore,
    storageSdk,
    auth: authSdk.getAuth(app),
    db: firestore.getFirestore(app),
    storage: storageSdk.getStorage(app),
    googleProvider: new authSdk.GoogleAuthProvider(),
  };
}

/** Resolves to the Firebase services, or null when Firebase isn't configured. */
export function getFirebase() {
  if (!isFirebaseConfigured) return Promise.resolve(null);
  pending ??= load();
  return pending;
}
