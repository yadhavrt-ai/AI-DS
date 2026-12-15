import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { recordParticipantLogin } from '../services/firestoreService';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  emailVerified: boolean;
  needsEmailVerification: boolean;
  isAdminClaim: boolean;
  loginWithEmail: (email: string, password: string) => Promise<User>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshEmailVerification: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the organisers.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. If this is a new email, click "Create New Account". If you used Google Sign-In before, click "Continue with Google" or "Forgot Password?" to set a password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please log in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Previous Google sign-in attempt was cancelled. Please try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled in Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState<boolean>(false);
  const [isAdminClaim, setIsAdminClaim] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(Boolean(isFirebaseConfigured));

  useEffect(() => {
    if (!auth || !isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      const verified = Boolean(firebaseUser?.emailVerified);
      setEmailVerified(verified);

      if (firebaseUser && verified) {
        recordParticipantLogin(firebaseUser);
        try {
          const tokenResult = await firebaseUser.getIdTokenResult();
          setIsAdminClaim(tokenResult.claims.admin === true);
        } catch {
          setIsAdminClaim(false);
        }
      } else {
        setIsAdminClaim(false);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, password: string): Promise<User> => {
    if (!auth || !isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured in .env.');
    }
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await credential.user.reload();
      setUser(credential.user);
      setEmailVerified(Boolean(credential.user.emailVerified));
      if (credential.user.emailVerified) {
        recordParticipantLogin(credential.user);
        try {
          const token = await credential.user.getIdTokenResult(true);
          setIsAdminClaim(token.claims.admin === true);
        } catch {
          setIsAdminClaim(false);
        }
      } else {
        setIsAdminClaim(false);
      }
      return credential.user;
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const signupWithEmail = async (
    name: string,
    email: string,
    password: string
  ): Promise<User> => {
    if (!auth || !isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured in .env.');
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
      await sendEmailVerification(credential.user);
      setUser(credential.user);
      setEmailVerified(Boolean(credential.user.emailVerified));
      if (credential.user.emailVerified) {
        recordParticipantLogin(credential.user);
        try {
          const token = await credential.user.getIdTokenResult(true);
          setIsAdminClaim(token.claims.admin === true);
        } catch {
          setIsAdminClaim(false);
        }
      } else {
        setIsAdminClaim(false);
      }
      return credential.user;
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const loginWithGoogle = async (): Promise<User> => {
    if (!auth || !googleProvider || !isFirebaseConfigured) {
      throw new Error('Firebase Google Authentication is not configured in .env.');
    }
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      setUser(credential.user);
      setEmailVerified(Boolean(credential.user.emailVerified));
      if (credential.user.emailVerified) {
        recordParticipantLogin(credential.user);
        try {
          const token = await credential.user.getIdTokenResult(true);
          setIsAdminClaim(token.claims.admin === true);
        } catch {
          setIsAdminClaim(false);
        }
      } else {
        setIsAdminClaim(false);
      }
      return credential.user;
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const sendPasswordReset = async (email: string) => {
    if (!auth || !isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured in .env.');
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) {
      throw new Error('No active account found. Please sign in again.');
    }
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  }, []);

  const refreshEmailVerification = useCallback(async (): Promise<boolean> => {
    if (!auth?.currentUser) return false;
    await auth.currentUser.reload();
    const verified = Boolean(auth.currentUser.emailVerified);
    if (verified && auth.currentUser) {
      // Force JWT refresh so Firestore rules see email_verified == true immediately
      await auth.currentUser.getIdToken(true);
      recordParticipantLogin(auth.currentUser);
      try {
        const token = await auth.currentUser.getIdTokenResult();
        setIsAdminClaim(token.claims.admin === true);
      } catch {
        setIsAdminClaim(false);
      }
    }
    setUser(auth.currentUser);
    setEmailVerified(verified);
    return verified;
  }, []);

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setEmailVerified(false);
    setIsAdminClaim(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user && emailVerified),
        emailVerified,
        needsEmailVerification: Boolean(user && !emailVerified),
        isAdminClaim,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        sendPasswordReset,
        resendVerificationEmail,
        refreshEmailVerification,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
