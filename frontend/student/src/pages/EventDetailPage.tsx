import React, { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  IndianRupee,
  Loader2,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BackToTopButton } from '../components/CinematicMotion';
import { ZigZagReveal } from '../components/ZigZagReveal';
import { getEventVisual, getTeamRuleLabel } from '../components/EventsSection';
import { useSymposiumData } from '../context/SymposiumDataContext';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';

export const EventDetailPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const location = useLocation();
  const { events, settings, loading } = useSymposiumData();

  const event = events.find((e) => e.eventId === eventId) ?? null;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = event
      ? `${event.eventName} — Tech Fest 2027`
      : 'Event Details — Tech Fest 2027';
  }, [event]);

  const backTarget =
    (location.state as { from?: string } | null)?.from === '/symposium'
      ? '/symposium#events'
      : '/symposium/events';

  const formattedDate = (() => {
    const d = new Date(settings.eventDate);
    if (Number.isNaN(d.getTime())) return '12 February 2027';
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02040a] text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to={backTarget}
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        {loading ? (
          <div className="glass-card mt-8 flex flex-col items-center justify-center rounded-3xl border border-blue-500/20 p-12 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
            <p className="mt-3 text-sm">Loading event details...</p>
          </div>
        ) : !event ? (
          <ZigZagReveal direction="left" immediate>
            <div className="glass-card mt-8 rounded-3xl border border-blue-500/25 p-8 text-center sm:p-12">
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Event Not Found
              </h1>
              <p className="mt-3 text-sm text-zinc-400">
                The requested event could not be found in Tech Fest 2027.
              </p>
              <Link
                to="/symposium/events"
                className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-3 text-sm font-bold text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Events
              </Link>
            </div>
          </ZigZagReveal>
        ) : (
          (() => {
            const visual = getEventVisual(event);
            const Icon = visual.Icon;
            const isOpen =
              event.registrationStatus === 'open' &&
              settings.registrationStatus === 'open';
            const fee = event.registrationFee ?? SYMPOSIUM_FEE_PER_HEAD;
            const ruleLabel = getTeamRuleLabel(event);

            return (
              <div className="mt-6 space-y-6">
                {/* 1. Left: Event Hero Card */}
                <ZigZagReveal direction="left" delayMs={40} immediate>
                  <section className="glass-card rounded-3xl border border-cyan-400/35 p-6 shadow-[0_0_55px_rgba(37,99,235,0.25)] sm:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${visual.iconColor}`}
                        >
                          <Icon className="h-7 w-7" />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-300">
                            Tech Fest 2027 Event
                          </span>
                          <h1 className="font-display text-3xl font-extrabold tracking-wide text-white sm:text-4xl">
                            {event.eventName}
                          </h1>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                          isOpen
                            ? 'border border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                            : 'border border-red-400/35 bg-red-500/10 text-red-300'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isOpen ? 'Registration Open' : 'Registration Closed'}
                      </span>
                    </div>

                    <p className="mt-6 text-base leading-relaxed text-zinc-200 sm:text-lg">
                      {event.description}
                    </p>
                  </section>
                </ZigZagReveal>

                {/* 2. Right: Official Rules & Event Info */}
                <ZigZagReveal direction="right" delayMs={140} immediate>
                  <section className="glass-card rounded-3xl border border-blue-500/25 p-6 sm:p-8">
                    <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                      Event Details &amp; Participation Rule
                    </h2>

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-blue-500/20 bg-black/55 p-4">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <Users className="h-4 w-4 text-cyan-300" />
                          <span>Team Size Rule</span>
                        </div>
                        <div className="mt-2 font-display text-base font-bold text-white">
                          {ruleLabel}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-blue-500/20 bg-black/55 p-4">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <IndianRupee className="h-4 w-4 text-cyan-300" />
                          <span>Registration Fee</span>
                        </div>
                        <div className="mt-2 font-display text-base font-bold text-white">
                          ₹{fee} per head
                        </div>
                      </div>

                      <div className="rounded-2xl border border-blue-500/20 bg-black/55 p-4">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <Calendar className="h-4 w-4 text-blue-300" />
                          <span>Event Date</span>
                        </div>
                        <div className="mt-2 font-display text-base font-bold text-white">
                          {formattedDate}
                        </div>
                      </div>
                    </div>
                  </section>
                </ZigZagReveal>

                {/* 3. Left: Registration Action */}
                <ZigZagReveal direction="left" delayMs={220} immediate>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      to={backTarget}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-blue-500/30 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:border-cyan-400/50 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back to Events
                    </Link>

                    {isOpen ? (
                      <Link
                        to={`/register?eventId=${encodeURIComponent(event.eventId)}`}
                        className="btn-cinematic inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-8 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(37,99,235,0.45)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                      >
                        Register Now for {event.eventName}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex min-h-[48px] cursor-not-allowed items-center justify-center rounded-full border border-white/10 bg-zinc-900 px-8 py-3.5 text-sm font-medium text-zinc-500"
                      >
                        Registration Closed
                      </button>
                    )}
                  </div>
                </ZigZagReveal>
              </div>
            );
          })()
        )}
      </main>

      <Footer settings={settings} />
      <BackToTopButton />
    </div>
  );
};
