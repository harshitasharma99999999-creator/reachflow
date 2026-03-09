// Firebase configuration and initialization
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBKz4j4O16tXWVXB24qPyrUxcP2AlMDihY",
  authDomain: "reachfloww.firebaseapp.com",
  projectId: "reachfloww",
  storageBucket: "reachfloww.firebasestorage.app",
  messagingSenderId: "804054536095",
  appId: "1:804054536095:web:36e71d5072472253dd37aa",
  measurementId: "G-S3JVJ1NK33",
};

// Prevent re-initialization on hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
