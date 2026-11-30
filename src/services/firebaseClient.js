import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAHbuuFYXh61fSv7nMv5E78nJDu9tnMHPM",
  authDomain: "osce-live.firebaseapp.com",
  projectId: "osce-live",
  storageBucket: "osce-live.firebasestorage.app",
  messagingSenderId: "680973204550",
  appId: "1:680973204550:web:a728f57951526dbd581e47",
  measurementId: "G-WP80CDRHWZ"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });