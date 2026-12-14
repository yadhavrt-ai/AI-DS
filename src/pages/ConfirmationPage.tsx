import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Home, Loader2, Printer, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Logo } from '../components/Logo';
import { ZigZagReveal } from '../components/ZigZagReveal';
import { useSymposiumData } from '../context/SymposiumDataContext';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';
import { getMyRegistrationById } from '../services/firestoreService';
import type { RegistrationRecord } from '../types';

export const ConfirmationPage: React.FC = () => {
  const { registrationId } = useParams<{ registrationId: string }>();
  const location = useLocation();
  const { settings } = useSymposiumData();

  const stateReg = (location.state as { registration?: RegistrationRecord } | null)
    ?.registration;

  const [registration, setRegistration] = useState<RegistrationRecord | null>(() => {
    if (stateReg) return stateReg;
    if (registrationId) {
      try {
        const cached = sessionStorage.getItem(`aiqubit_receipt_${registrationId}`);
        if (cached) return JSON.parse(cached) as RegistrationRecord;
      } catch {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(!registration && Boolean(registrationId));

  useEffect(() => {
    document.title = 'Tech Fest 2027 — Registration Confirmation';
  }, []);

  useEffect(() => {
    if (registration || !registrationId) return;
    let active = true;
    setLoading(true);
    getMyRegistrationById(registrationId)
      .then((rec) => {
        if (active && rec) setRegistration(rec);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [registration, registrationId]);

  const participantCount = registration
    ? registration.members?.length || 1 + (registration.teamMembers?.length ?? 0)
    : 1;
  const totalFee = participantCount * SYMPOSIUM_FEE_PER_HEAD;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02040a] text-white">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ZigZagReveal direction="left" immediate>
          {loading ? (
            <div className="glass-card flex flex-col items-center justify-center rounded-2xl border border-white/15 p-12 text-zinc-400">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
              <p className="mt-3 text-sm">Loading registration pass...</p>
            </div>
          ) : !registration ? (
            <div className="glass-card rounded-2xl border border-white/15 p-10 text-center">
              <ShieldCheck className="mx-auto h-10 w-10 text-cyan-300" />
              <h1 className="mt-4 font-display text-2xl font-bold text-white">
                Registration Pass Not Found
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                You can view only your own registrations from your account.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/my-registrations"
                  className="rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  My Registrations
                </Link>
                <Link
                  to="/symposium"
                  className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-medium text-white"
                >
                  Return Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="print-card glass-card rounded-3xl border border-cyan-400/25 p-6 sm:p-10">
              {/* Pass Header */}
              <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <Logo size="md" className="border-cyan-400/35" />
                  <div>
                    <div className="font-display text-xl font-bold tracking-wider text-white">
                      Tech Fest 2027
                    </div>
                    <div className="text-xs text-zinc-400">
                      Symposium Registration Confirmation • 12 February 2027
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-left sm:text-right">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Slot Registered
                  </div>
                  <div className="font-mono-code mt-0.5 text-xs font-bold text-white">
                    {registration.registrationId}
                  </div>
                </div>
              </div>

              {/* Info Note */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-black/60 p-4 text-sm text-zinc-300">
                Your registration for{' '}
                <strong className="text-cyan-300">{registration.eventName}</strong> has
                been saved in Cloud Firestore. Registration fee:{' '}
                <strong className="text-white">
                  ₹{totalFee.toLocaleString('en-IN')} ({participantCount} × ₹
                  {SYMPOSIUM_FEE_PER_HEAD})
                </strong>{' '}
                — payable at the event registration desk (payment is not collected
                online).
              </div>

              {/* Participant Details */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-black/50 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Student Name
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {registration.studentName}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    College Name
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {registration.collegeName}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Department &amp; Year
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {registration.department} — {registration.year}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Contact Details
                  </div>
                  <div className="mt-1 text-sm text-white">{registration.email}</div>
                  <div className="text-xs text-zinc-400">{registration.phone}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Selected Event
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {registration.eventName}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Participation &amp; Fee
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {registration.participationType} ({participantCount} participant
                    {participantCount === 1 ? '' : 's'})
                  </div>
                  <div className="text-xs text-cyan-300">
                    Payable at desk: ₹{totalFee.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {registration.participationType === 'Team' && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-black/50 p-5">
                  <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-zinc-300">
                    Team Details — {registration.teamName}
                  </h2>
                  {registration.teamLeader && (
                    <p className="mt-2 text-xs text-zinc-400">
                      Team Leader:{' '}
                      <strong className="text-white">{registration.teamLeader.name}</strong>{' '}
                      ({registration.teamLeader.phone})
                    </p>
                  )}
                  {registration.teamMembers.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-zinc-300">
                      {registration.teamMembers.map((m, i) => (
                        <div key={i} className="flex justify-between">
                          <span>
                            {i + 2}. {m.name}
                          </span>
                          <span className="text-zinc-400">
                            {[m.department, m.year, m.phone].filter(Boolean).join(' • ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-cinematic inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-2.5 text-sm font-semibold text-white hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <Printer className="h-4 w-4" />
                  Print Confirmation
                </button>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/my-registrations"
                    className="rounded-full border border-cyan-400/40 px-5 py-2.5 text-sm font-medium text-cyan-200 hover:bg-cyan-500/10"
                  >
                    My Passes
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/5"
                  >
                    Register Another Event
                  </Link>
                  <Link
                    to="/symposium"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-5 py-2.5 text-sm text-zinc-300 hover:text-white"
                  >
                    <Home className="h-4 w-4" />
                    Home
                  </Link>
                </div>
              </div>
            </div>
          )}
        </ZigZagReveal>
      </main>

      <Footer settings={settings} />
    </div>
  );
};
