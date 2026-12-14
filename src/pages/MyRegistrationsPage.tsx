import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Printer,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BackToTopButton } from '../components/CinematicMotion';
import { ZigZagReveal } from '../components/ZigZagReveal';
import { useAuth } from '../context/AuthContext';
import { useSymposiumData } from '../context/SymposiumDataContext';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';
import { subscribeMyRegistrations } from '../services/firestoreService';
import type { RegistrationRecord } from '../types';

export const MyRegistrationsPage: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSymposiumData();
  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Tech Fest 2027 — My Registrations';
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      setRecords([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsub = subscribeMyRegistrations(
      user.uid,
      (data) => {
        setRecords(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [user?.uid]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02040a] text-white">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Link
          to="/symposium"
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-zinc-400 hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tech Fest Home
        </Link>

        <ZigZagReveal direction="left" immediate>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Participant Account • {user?.email}
              </span>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                My <span className="text-cyber-gradient">Registrations</span>
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                You can view only your own confirmed Tech Fest 2027 event passes here.
              </p>
            </div>

            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:brightness-110"
            >
              Register Another Event
            </Link>
          </div>
        </ZigZagReveal>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
            <div>{error}</div>
          </div>
        )}

        {loading ? (
          <div className="glass-card mt-10 flex flex-col items-center justify-center rounded-2xl border border-blue-500/20 p-12 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
            <p className="mt-3 text-sm">Loading your event passes...</p>
          </div>
        ) : records.length === 0 ? (
          <ZigZagReveal direction="right" delayMs={80} immediate>
            <div className="glass-card mt-10 rounded-2xl border border-white/15 p-10 text-center">
              <ClipboardCheck className="mx-auto h-10 w-10 text-cyan-300" />
              <h2 className="mt-4 font-display text-xl font-bold text-white">
                No Registrations Yet
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                You have not registered for any Tech Fest 2027 event with this account yet.
              </p>
              <Link
                to="/register"
                className="mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-2.5 text-sm font-semibold text-white"
              >
                Register Now
              </Link>
            </div>
          </ZigZagReveal>
        ) : (
          <div className="mt-8 grid gap-5">
            {records.map((rec, idx) => {
              const memberCount = rec.members.length || 1;
              const feeTotal = memberCount * SYMPOSIUM_FEE_PER_HEAD;
              return (
                <ZigZagReveal
                  key={rec.registrationId}
                  direction={idx % 2 === 0 ? 'left' : 'right'}
                  delayMs={idx * 70}
                  immediate
                >
                  <div className="glass-card card-cinematic rounded-2xl border border-cyan-400/25 p-5 hover:border-cyan-400/55 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            {rec.registrationStatus === 'cancelled'
                              ? 'Cancelled'
                              : 'Confirmed'}
                          </span>
                          <span className="font-mono-code text-xs text-zinc-400">
                            ID: {rec.registrationId}
                          </span>
                        </div>

                        <h2 className="mt-2 font-display text-xl font-bold text-white">
                          {rec.eventName}
                        </h2>

                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-300">
                          <span>
                            College: <strong className="text-white">{rec.collegeName}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-cyan-300" />
                            {rec.participationType} ({memberCount} participant
                            {memberCount === 1 ? '' : 's'})
                          </span>
                          <span>
                            Fee at desk:{' '}
                            <strong className="text-cyan-300">
                              ₹{feeTotal.toLocaleString('en-IN')}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1 text-zinc-400">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(rec.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>

                        {rec.participationType === 'Team' && rec.teamName && (
                          <p className="mt-2 text-xs text-zinc-400">
                            Team: <span className="text-white">{rec.teamName}</span> • Members:{' '}
                            {rec.members.map((m) => m.name).join(', ')}
                          </p>
                        )}
                      </div>

                      <Link
                        to={`/confirmation/${encodeURIComponent(rec.registrationId)}`}
                        state={{ registration: rec }}
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-5 py-2.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20"
                      >
                        <Printer className="h-4 w-4" />
                        View / Print Pass
                      </Link>
                    </div>
                  </div>
                </ZigZagReveal>
              );
            })}
          </div>
        )}
      </main>

      <Footer settings={settings} />
      <BackToTopButton />
    </div>
  );
};
