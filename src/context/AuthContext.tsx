import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  loginAdminWithGoogle: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function formatFirebaseAuthError(err: unknown): string {
  if (!(err instanceof Error)) {
    return 'Authentication failed. Please try again.';
  }
  const code = (err as { code?: string }).code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email address or password. Please verify your credentials or create an account.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Please log in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing.';
    case 'auth/cancelled-popup-request':
      return 'Previous Google sign-in request was cancelled. Please try again.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Allow popups for this site and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console (Authentication → Sign-in method).';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return err.message || 'Authentication failed. Please try again.';
  }
}

async function resolveUserProfile(firebaseUser: User): Promise<UserProfile> {
  const baseProfile: UserProfile = {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName ?? 'Participant',
    email: firebaseUser.email ?? '',
    role: 'user',
    createdAt: '',
  };

  if (!db) return baseProfile;

  try {
    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        uid: firebaseUser.uid,
        name: data.name ?? baseProfile.name,
        email: data.email ?? baseProfile.email,
        role: data.role === 'admin' ? 'admin' : data.role === 'staff' ? 'staff' : 'user',
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? '',
      };
    }
  } catch {
    // Gracefully default to standard authenticated user if users/{uid} isn't readable
  }

  return baseProfile;
}

async function verifyAdminProfile(firebaseUser: User): Promise<UserProfile> {
  if (!auth || !db) {
    throw new Error('Firebase is not configured.');
  }
  const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
  if (!userDoc.exists() || userDoc.data().role !== 'admin') {
    await signOut(auth);
    throw new Error(
      'Access denied. This account does not have administrator privileges.'
    );
  }
  const data = userDoc.data();
  return {
    uid: firebaseUser.uid,
    name: data.name ?? firebaseUser.displayName ?? 'Administrator',
    email: data.email ?? firebaseUser.email ?? '',
    role: 'admin',
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? '',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const resolved = await resolveUserProfile(firebaseUser);
      setUser(firebaseUser);
      setProfile(resolved);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    if (!auth) {
      throw new Error('Firebase Authentication is not configured.');
    }
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const resolved = await resolveUserProfile(credential.user);
      setUser(credential.user);
      setProfile(resolved);
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const signupWithEmail = async (name: string, email: string, password: string) => {
    if (!auth) {
      throw new Error('Firebase Authentication is not configured.');
    }
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      if (name.trim()) {
        await updateProfile(credential.user, { displayName: name.trim() });
      }
      const resolved = await resolveUserProfile(credential.user);
      setUser(credential.user);
      setProfile({ ...resolved, name: name.trim() || resolved.name });
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const loginWithGoogle = async () => {
    if (!auth || !googleProvider) {
      throw new Error('Firebase Google Authentication is not configured.');
    }
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const resolved = await resolveUserProfile(credential.user);
      setUser(credential.user);
      setProfile(resolved);
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const sendPasswordReset = async (email: string) => {
    if (!auth) {
      throw new Error('Firebase Authentication is not configured.');
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setProfile(null);
  };

  const loginAdmin = async (email: string, password: string) => {
    if (!auth || !db) {
      throw new Error('Firebase Authentication is not configured.');
    }
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const adminProfile = await verifyAdminProfile(credential.user);
      setUser(credential.user);
      setProfile(adminProfile);
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const loginAdminWithGoogle = async () => {
    if (!auth || !db || !googleProvider) {
      throw new Error('Firebase Google Authentication is not configured.');
    }
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const adminProfile = await verifyAdminProfile(credential.user);
      setUser(credential.user);
      setProfile(adminProfile);
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated: Boolean(user),
        isAdmin: Boolean(user && profile?.role === 'admin'),
        loading,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        sendPasswordReset,
        logout,
        loginAdmin,
        loginAdminWithGoogle,
        logoutAdmin: logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
