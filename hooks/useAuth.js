// Authentication hook — wraps Firebase Auth state
import { useState, useEffect, useContext, createContext } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const value = useProvideAuth();
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

function useProvideAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redirectLoading, setRedirectLoading] = useState(false);

  // Persist user doc to Firestore on first sign-up / Google sign-in
  const createUserDoc = async (firebaseUser, extra = {}) => {
    const ref = doc(db, 'users', firebaseUser.uid);
    await setDoc(
      ref,
      {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || extra.displayName || '',
        photoURL: firebaseUser.photoURL || '',
        createdAt: serverTimestamp(),
        ...extra,
      },
      { merge: true }
    );
  };

  const signUp = async (email, password, displayName) => {
    const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(firebaseUser, { displayName });
    await createUserDoc(firebaseUser, { displayName });
    return firebaseUser;
  };

  const signIn = async (email, password) => {
    const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
    return firebaseUser;
  };

  // Uses redirect flow — works reliably on all browsers and hosted apps
  const signInWithGoogle = () => {
    setRedirectLoading(true);
    return signInWithRedirect(auth, googleProvider);
  };

  const logOut = () => signOut(auth);

  useEffect(() => {
    // Handle the return from Google redirect sign-in
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          await createUserDoc(result.user);
        }
      })
      .catch((err) => {
        console.error('Redirect result error:', err.message);
      });

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      setRedirectLoading(false);
    });

    return unsubscribe;
  }, []);

  return { user, loading, redirectLoading, signUp, signIn, signInWithGoogle, logOut };
}
