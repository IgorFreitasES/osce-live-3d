import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDNsuV9D6w1fP5cVeWIA9tc8l8u01a98M",
  authDomain: "osce-live.firebaseapp.com",
  projectId: "osce-live",
  storageBucket: "osce-live.firebasestorage.app",
  messagingSenderId: "680973204550",
  appId: "1:680973204550:web:e45e6625f1f9a216ed861d1",
  measurementId: "G-6K04C6099Z"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });