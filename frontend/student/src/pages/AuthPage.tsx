import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ZigZagReveal } from '../components/ZigZagReveal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { validateEmail } from '../utils/validation';

type AuthMode = 'login' | 'signup' | 'forgot';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    user,
    isAuthenticated,
    needsEmailVerification,
    isAdminClaim,
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    sendPasswordReset,
    resendVerificationEmail,
    refreshEmailVerification,
    logout,
  } = useAuth();

  const ADMIN_SITE_URL = 'https://symposium-e8eba-admin.web.app';

  const redirectTarget = (() => {
    const raw = searchParams.get('redirect');
    if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
      return raw;
    }
    return '/register';
  })();

  const handleLogoutAndSwitch = async () => {
    await logout();
    setError(null);
    setInfoMsg(null);
    showToast('Signed out. You can now sign in with another account.', 'info');
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setInfoMsg(null);
  };

  const handleCheckVerification = async () => {
    setCheckingVerify(true);
    setError(null);
    try {
      const verified = await refreshEmailVerification();
      if (verified) {
        showToast('Email verified! Welcome to Tech Fest 2027.', 'success');
        navigate(redirectTarget, { replace: true });
      } else {
        setError('Your email is still not verified. Please click the verification link in your inbox (or Spam folder) first.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check verification status.');
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    setError(null);
    try {
      await resendVerificationEmail();
      setInfoMsg(`Verification link re-sent to ${user?.email}. Please check your inbox and spam folder.`);
      showToast('Verification email sent!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not resend verification email.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!isFirebaseConfigured) {
      setError('Firebase Authentication is not configured in .env.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        await sendPasswordReset(email);
        const msg = `Password reset email sent to ${email.trim()}. Check your inbox (and spam folder).`;
        setInfoMsg(msg);
        showToast('Password reset email sent.', 'success');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not send reset email.';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await loginWithEmail(email, password);
        if (!loggedUser.emailVerified) {
          setInfoMsg('Your email address is not verified yet. Please click the verification link in your inbox, or resend it below.');
          showToast('Email verification required before continuing.', 'info');
          return;
        }
        const token = await loggedUser.getIdTokenResult(true);
        if (token.claims.admin === true) {
          showToast('Admin verified! Opening Organiser Console...', 'success');
          window.location.href = ADMIN_SITE_URL;
          return;
        }
        showToast('Welcome to Tech Fest 2027!', 'success');
        navigate(redirectTarget, { replace: true });
      } else {
        await signupWithEmail(name, email, password);
        setInfoMsg(
          `Verification link sent to ${email.trim()}. Please click that link in your email, then click "I've Verified — Continue".`
        );
        showToast('Account created! Please verify your email address.', 'success');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setInfoMsg(null);

    if (!isFirebaseConfigured) {
      setError('Firebase Google Authentication is not configured in .env.');
      return;
    }

    setGoogleSubmitting(true);
    try {
      const gUser = await loginWithGoogle();
      if (!gUser.emailVerified) {
        setInfoMsg('Please verify your account email before continuing.');
        return;
      }
      const token = await gUser.getIdTokenResult(true);
      if (token.claims.admin === true) {
        showToast('Admin verified! Opening Organiser Console...', 'success');
        window.location.href = ADMIN_SITE_URL;
        return;
      }
      showToast('Signed in with Google!', 'success');
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-black px-4 py-8 text-white sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[460px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.48) 0%, rgba(14,165,233,0.34) 55%, transparent 80%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/symposium"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-blue-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Symposium Home
        </Link>
        <span className="text-[11px] uppercase tracking-widest text-zinc-500">
          Participant Registration
        </span>
      </div>

      <div className="relative z-10 mx-auto my-8 w-full max-w-md">
        <ZigZagReveal direction="left" immediate>
          <div className="glass-card rounded-3xl border border-blue-400/25 p-6 shadow-[0_0_60px_rgba(59,130,246,0.18)] sm:p-9">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 rounded-full bg-gradient-to-tr from-blue-600 via-blue-400 to-cyan-400 p-[2px]">
                <Logo size="md" className="border-0" />
              </div>

              <h1 className="font-display text-xl font-bold tracking-wide text-white sm:text-2xl">
                WELCOME TO AIQUBIT SYMPOSIUM 2027
              </h1>

              <p className="mt-2 text-xs text-zinc-400">
                {needsEmailVerification
                  ? 'Verify your email address to unlock event registration.'
                  : mode === 'login'
                    ? 'Sign in with any verified Google account or email to explore events and register.'
                    : mode === 'signup'
                      ? 'Create your participant account (email verification required).'
                      : 'Enter your registered email to receive a password reset link.'}
              </p>
            </div>

            {isAuthenticated && user && (
              <div className="mt-6 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Verified Session Active</span>
                </div>
                <p className="mt-1.5 text-zinc-300">
                  Signed in as <strong className="text-white">{user.email}</strong>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {isAdminClaim && (
                    <a
                      href={ADMIN_SITE_URL}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 px-4 py-2 font-bold text-white hover:brightness-110"
                    >
                      Open Admin Console
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(redirectTarget)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 font-bold text-white hover:brightness-110"
                  >
                    Enter Symposium 2027
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleLogoutAndSwitch}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-medium text-zinc-200 hover:bg-white/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              </div>
            )}

            {needsEmailVerification && user ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-xs text-zinc-200">
                  <div className="flex items-center gap-2 font-semibold text-amber-300">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Email Verification Required</span>
                  </div>
                  <p className="mt-2 leading-relaxed text-zinc-300">
                    We sent a verification link to{' '}
                    <strong className="text-white">{user.email}</strong>. Click the link in your inbox (or spam folder), then press the button below.
                  </p>
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{error}</span>
                  </div>
                )}

                {infoMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCheckVerification}
                  disabled={checkingVerify}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.45)] hover:brightness-110 disabled:opacity-50"
                >
                  {checkingVerify ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  {checkingVerify ? 'Checking...' : "I've Verified — Continue"}
                </button>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resending}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {resending ? 'Sending...' : 'Resend Link'}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogoutAndSwitch}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                {mode !== 'forgot' && (
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={submitting || googleSubmitting}
                      className="btn-cinematic inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.45)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-50"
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
                      {googleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
                    </button>

                    <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-zinc-500">
                      <div className="h-px flex-1 bg-white/10" />
                      <span>or sign in with email</span>
                      <div className="h-px flex-1 bg-white/10" />
                    </div>
                  </div>
                )}

                {mode !== 'forgot' && (
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-black/60 p-1">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                        mode === 'login'
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                        mode === 'signup'
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Create New Account
                    </button>
                  </div>
                )}

                {error && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{error}</span>
                  </div>
                )}

                {infoMsg && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                  {mode === 'signup' && (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Email Address *
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@college.edu"
                        autoComplete="email"
                        className="w-full rounded-xl border border-white/15 bg-black/80 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-600 focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {mode !== 'forgot' && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Password *
                        </label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => switchMode('forgot')}
                            className="text-[11px] font-medium text-blue-300 hover:text-blue-200"
                          >
                            Forgot Password?
                          </button>
                        )}
                      </div>
                      <div className="relative mt-1.5">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          autoComplete={
                            mode === 'login' ? 'current-password' : 'new-password'
                          }
                          className="w-full rounded-xl border border-white/15 bg-black/80 py-2.5 pl-3.5 pr-10 text-sm text-white placeholder-zinc-600 focus:border-blue-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        Confirm Password *
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        autoComplete="new-password"
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || googleSubmitting}
                    className="btn-cinematic mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-blue-400/40 bg-black/70 px-6 py-3 text-sm font-semibold text-white hover:border-cyan-400/60 hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : mode === 'login' ? (
                      <LogIn className="h-4 w-4" />
                    ) : mode === 'signup' ? (
                      <UserPlus className="h-4 w-4" />
                    ) : (
                      <KeyRound className="h-4 w-4" />
                    )}
                    {submitting
                      ? 'Please wait...'
                      : mode === 'login'
                        ? 'Login with Email'
                        : mode === 'signup'
                          ? 'Create New Account'
                          : 'Send Reset Email'}
                  </button>
                </form>

                {mode === 'forgot' && (
                  <div className="mt-5 text-center">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-xs font-medium text-blue-300 hover:text-blue-200"
                    >
                      ← Back to Login
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </ZigZagReveal>
      </div>

      <div className="relative z-10 text-center text-[11px] text-zinc-600">
        Karpagam Academy of Higher Education • Department of AI &amp; DS • AIQUBIT 2027
      </div>
    </div>
  );
};
