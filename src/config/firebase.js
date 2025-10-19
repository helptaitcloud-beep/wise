import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, setLogLevel } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB44_SXUq9bUW7q9k5ilfxlMDyDUB-BdK4",
  authDomain: "hpanel-db.firebaseapp.com",
  projectId: "hpanel-db",
  storageBucket: "hpanel-db.firebasestorage.app",
  messagingSenderId: "789825501311",
  appId: "1:789825501311:web:7d0f68a4b85eb116e1a74a",
  measurementId: "G-GG9B9F65C6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Reduce Firestore logs: show only errors (hide warnings like WebChannel transport)
setLogLevel('error');

// Initialize Firebase services
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  // Avoid WebChannel transport issues by using long polling
  experimentalForceLongPolling: true,
  useFetchStreams: false,
});
export const storage = getStorage(app);
export const functions = getFunctions(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

// Connect to emulators in development (optional)
if (process.env.NODE_ENV === 'development' && process.env.REACT_APP_USE_FIREBASE_EMULATOR === 'true') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099');
    connectFirestoreEmulator(db, 'localhost', 8080);
    connectStorageEmulator(storage, 'localhost', 9199);
    connectFunctionsEmulator(functions, 'localhost', 5001);
  } catch (error) {
    console.warn('Firebase emulator connection failed:', error);
  }
}

export default app;
