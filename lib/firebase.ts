import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: "wisekingbrand.firebaseapp.com",
  projectId: "wisekingbrand",
  storageBucket: "wisekingbrand.firebasestorage.app",
  messagingSenderId: "626527415647",
  appId: "1:626527415647:web:f2efebcbe87700f7dd9aea",
  measurementId: "G-GW66QP9CRX"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

let auth: Auth | null = null;
if (typeof window !== 'undefined' && firebaseConfig.apiKey) {
  try {
    auth = getAuth(app);
  } catch (err) {
    console.warn('[Firebase] Could not initialize Firebase Auth:', err);
  }
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export { app, db, auth, googleProvider };
