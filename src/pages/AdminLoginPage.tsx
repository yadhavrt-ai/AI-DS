import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isFirebaseConfigured } from '../lib/firebase';

export const AdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isAdmin, loginAdmin, loginAdminWithGoogle } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isFirebaseConfigured) {
      setError('Firebase is not configured. Add your .env credentials first.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      showToast('Signed in to AIQUBIT Admin Dashboard.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Invalid administrator credentials.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!isFirebaseConfigured) {
      setError('Firebase is not configured. Add your .env credentials first.');
      return;
    }
    setGoogleSubmitting(true);
    try {
      await loginAdminWithGoogle();
      showToast('Signed in with Google to AIQUBIT Admin Dashboard.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in failed.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-black px-4 py-8 text-white">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/symposium"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Website
        </Link>
      </div>

      <div className="mx-auto my-auto w-full max-w-md rounded-3xl border border-white/15 bg-zinc-950 p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <Logo size="md" className="mb-4" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authorized Access Only
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            AIQUBIT Admin Portal
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400">
            Sign in with your administrator Email/Password or Google account. Public
            admin registration is disabled.
          </p>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aiqubit.org"
              autoComplete="email"
              className="mt-2 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoComplete="current-password"
              className="mt-2 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || googleSubmitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-zinc-200 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {submitting ? 'Authenticating...' : 'Sign In with Email'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-zinc-600">
          <div className="h-px flex-1 bg-white/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting || googleSubmitting}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-white/20 bg-black px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5 disabled:opacity-50"
        >
          {googleSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
          )}
          {googleSubmitting ? 'Signing in...' : 'Sign In with Google'}
        </button>
      </div>

      <div className="text-center text-xs text-zinc-600">
        Role-based access enforced via Firebase Auth &amp; Firestore Security Rules.
      </div>
    </div>
  );
};
