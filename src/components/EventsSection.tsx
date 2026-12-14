import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  BrainCircuit,
  Cpu,
  Eye,
  Film,
  IndianRupee,
  Loader2,
  SearchCode,
  Users,
  Zap,
} from 'lucide-react';
import { ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import { useResponsiveMotion } from '../hooks/useResponsiveMotion';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';
import type { SymposiumEvent, SymposiumSettings } from '../types';

interface EventsSectionProps {
  events: SymposiumEvent[];
  settings: SymposiumSettings;
  loading: boolean;
  initialSelectedId?: string;
}

export function getEventVisual(ev: SymposiumEvent) {
  const key = ev.iconKey || ev.eventId.toLowerCase();
  const name = ev.eventName.toLowerCase();

  if (key.includes('clip') || name.includes('clip')) {
    return {
      Icon: Film,
      iconColor: 'text-sky-300 border-blue-400/50 bg-blue-500/15',
      glow: 'hover:shadow-[0_0_28px_rgba(56,189,248,0.45)]',
    };
  }
  if (key.includes('ai') || name.includes('ai novat')) {
    return {
      Icon: BrainCircuit,
      iconColor: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15',
      glow: 'hover:shadow-[0_0_28px_rgba(34,211,238,0.45)]',
    };
  }
  if (key.includes('mystery') || name.includes('mystery')) {
    return {
      Icon: SearchCode,
      iconColor: 'text-blue-300 border-blue-400/50 bg-blue-500/15',
      glow: 'hover:shadow-[0_0_28px_rgba(59,130,246,0.45)]',
    };
  }
  if (key.includes('mind') || name.includes('mind decode')) {
    return {
      Icon: Brain,
      iconColor: 'text-cyan-200 border-sky-400/50 bg-sky-500/15',
      glow: 'hover:shadow-[0_0_28px_rgba(14,165,233,0.45)]',
    };
  }
  if (key.includes('volt') || name.includes('brain volt')) {
    return {
      Icon: Zap,
      iconColor: 'text-purple-200 border-purple-400/45 bg-purple-500/15',
      glow: 'hover:shadow-[0_0_28px_rgba(168,85,247,0.4)]',
    };
  }
  return {
    Icon: Cpu,
    iconColor: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15',
    glow: 'hover:shadow-[0_0_28px_rgba(34,211,238,0.45)]',
  };
}

export function getTeamRuleLabel(ev: SymposiumEvent): string {
  if (ev.teamRuleLabel) return ev.teamRuleLabel;
  if (ev.participationType === 'Individual' || ev.maxTeamSize === 1) {
    return 'Individual participation only';
  }
  const min = ev.minTeamSize ?? 2;
  if (min === ev.maxTeamSize) {
    return `Exactly ${min} members`;
  }
  return `${min}–${ev.maxTeamSize} members`;
}

export const EventsSection: React.FC<EventsSectionProps> = ({
  events,
  settings,
  loading,
}) => {
  const { isDesktop } = useResponsiveMotion();
  const [hoveredEvent, setHoveredEvent] = useState<SymposiumEvent | null>(null);

  // Responsive orbital radii for tablet (md) vs laptop/desktop (lg+)
  const rx = isDesktop ? 275 : 215;
  const ry = isDesktop ? 235 : 195;

  return (
    <section
      id="events"
      className="relative overflow-x-hidden border-b border-blue-500/15 bg-[#02050d] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <ZigZagReveal direction="left">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Tech Fest 2027 Lineup
              </span>
              <ScrollMaskText delay={0.06}>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  EXPLORE OUR <span className="text-cyber-gradient">EVENTS</span>
                </h2>
              </ScrollMaskText>
              <p className="mt-3 text-sm text-zinc-400">
                Select any event around the ring to jump straight into registration, or inspect full guidelines before you register. Registration fee is ₹{SYMPOSIUM_FEE_PER_HEAD} per head.
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-cyan-400/35 bg-blue-950/40 px-4 py-2 text-xs font-bold tracking-wider text-cyan-200 uppercase sm:self-auto">
              <span>Total Events:</span>
              <span className="font-mono-code rounded-full bg-cyan-400/20 px-2.5 py-0.5 text-sm text-white">
                {events.length}
              </span>
            </div>
          </div>
        </ZigZagReveal>

        {loading && (
          <div className="mt-14 flex flex-col items-center justify-center py-12 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
            <p className="mt-3 text-sm">Loading events...</p>
          </div>
        )}

        {!loading && events.length > 0 && (
          <div className="mt-10 sm:mt-14">
            {/* =====================================================
                MOBILE LAYOUT (< 768px): Centered 5 EVENTS hub + touch-ready event cards
               ===================================================== */}
            <div className="space-y-6 md:hidden">
              <ZigZagReveal direction="right" delayMs={80}>
                <div className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-full border border-cyan-400/45 bg-gradient-to-b from-blue-950/70 via-[#030712] to-black p-4 text-center shadow-[0_0_50px_rgba(37,99,235,0.35)]">
                  <div className="font-display text-5xl font-extrabold leading-none text-cyber-gradient">
                    {events.length}
                  </div>
                  <div className="mt-1.5 font-display text-xs font-bold tracking-[0.28em] text-white uppercase">
                    EVENTS
                  </div>
                  <div className="mt-2 text-[11px] text-cyan-200/85">
                    Tap any event to register
                  </div>
                </div>
              </ZigZagReveal>

              <div className="grid grid-cols-1 gap-3.5">
                {events.map((ev, idx) => {
                  const visual = getEventVisual(ev);
                  const Icon = visual.Icon;
                  const isOpen =
                    ev.registrationStatus === 'open' &&
                    settings.registrationStatus === 'open';
                  const fee = ev.registrationFee ?? SYMPOSIUM_FEE_PER_HEAD;
                  const ruleLabel = getTeamRuleLabel(ev);

                  return (
                    <ZigZagReveal key={ev.eventId} index={idx} delayMs={idx * 80}>
                      {isOpen ? (
                        <div
                          className={`glass-card card-cinematic group flex min-h-[76px] items-center justify-between gap-2.5 rounded-2xl border border-blue-500/25 p-4 hover:border-cyan-400/60 ${visual.glow}`}
                        >
                          <Link
                            to={`/symposium/events/${encodeURIComponent(ev.eventId)}`}
                            state={{ from: '/symposium' }}
                            className="flex min-w-0 flex-1 items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-xl"
                          >
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${visual.iconColor}`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                              <div className="font-display text-base font-bold tracking-wide text-white">
                                {ev.eventName}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-zinc-400">
                                <span className="inline-flex items-center gap-1 text-cyan-200">
                                  <Users className="h-3 w-3 text-cyan-300" />
                                  {ruleLabel}
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-blue-200">
                                  <IndianRupee className="h-3 w-3" />
                                  {fee}/head
                                </span>
                              </div>
                            </div>
                          </Link>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <Link
                              to={`/symposium/events/${encodeURIComponent(ev.eventId)}`}
                              state={{ from: '/symposium' }}
                              aria-label={`View details for ${ev.eventName}`}
                              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-blue-400/30 bg-black/50 text-cyan-200 transition-colors hover:border-cyan-300"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              to={`/register?eventId=${encodeURIComponent(ev.eventId)}`}
                              aria-label={`Register for ${ev.eventName}`}
                              className="btn-cinematic inline-flex min-h-[40px] items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-2 text-xs font-bold text-white"
                            >
                              Register
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <div className="glass-card flex items-center justify-between gap-3 rounded-2xl border border-white/10 p-4 opacity-60">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${visual.iconColor}`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <div>
                              <div className="font-display text-base font-bold text-white">
                                {ev.eventName}
                              </div>
                              <div className="text-xs text-red-300">
                                Registration Closed
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </ZigZagReveal>
                  );
                })}
              </div>
            </div>

            {/* =====================================================
                TABLET & DESKTOP (>= 768px): Circular Radial Selector with "5 EVENTS" in Center
               ===================================================== */}
            <ZigZagReveal direction="right" delayMs={100}>
              <div
                style={{ perspective: 1200 }}
                className="relative mx-auto hidden h-[540px] w-full max-w-[700px] items-center justify-center md:flex lg:h-[630px] lg:max-w-[820px]"
              >
                {/* Concentric orbital rings */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[390px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-500/25 lg:h-[470px] lg:w-[550px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[490px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-cyan-400/20 lg:h-[540px] lg:w-[630px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(37,99,235,0.5) 0%, rgba(14,165,233,0.28) 55%, transparent 80%)',
                  }}
                />

                {/* CENTER HUB: "5 EVENTS" with dynamic hovered event summary */}
                <div className="glass-card relative z-10 flex h-56 w-56 flex-col items-center justify-center rounded-full border border-cyan-400/45 p-6 text-center shadow-[0_0_60px_rgba(37,99,235,0.38)] lg:h-68 lg:w-68">
                  <AnimatePresence mode="wait">
                    {hoveredEvent ? (
                      <motion.div
                        key={hoveredEvent.eventId}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col items-center"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300">
                          {getTeamRuleLabel(hoveredEvent)}
                        </span>
                        <div className="mt-1.5 font-display text-lg font-extrabold tracking-wide text-white lg:text-xl">
                          {hoveredEvent.eventName}
                        </div>
                        <p className="mt-1.5 line-clamp-3 text-[11px] leading-snug text-zinc-300">
                          {hoveredEvent.description}
                        </p>
                        <span className="mt-2.5 text-[11px] font-semibold text-cyan-200">
                          Click node to register →
                        </span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="hub-default"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col items-center"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-cyan-300">
                          Tech Fest 2027
                        </span>
                        <div className="mt-1 font-display text-6xl font-extrabold leading-none text-cyber-gradient lg:text-7xl">
                          {events.length}
                        </div>
                        <div className="mt-1.5 font-display text-base font-bold tracking-[0.28em] text-white uppercase lg:text-lg">
                          EVENTS
                        </div>
                        <div className="mt-3 min-h-[34px] text-xs leading-snug text-zinc-300">
                          Click any event around the ring to register
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 5 Event Nodes Arranged Radially — Touch/Click opens Registration Directly */}
                {events.map((ev, idx) => {
                  const angleDeg = -90 + (idx * 360) / events.length;
                  const rad = (angleDeg * Math.PI) / 180;
                  const x = Math.round(Math.cos(rad) * rx);
                  const y = Math.round(Math.sin(rad) * ry);
                  const visual = getEventVisual(ev);
                  const Icon = visual.Icon;
                  const isOpen =
                    ev.registrationStatus === 'open' &&
                    settings.registrationStatus === 'open';
                  const ruleLabel = getTeamRuleLabel(ev);
                  const isHovered = hoveredEvent?.eventId === ev.eventId;

                  return (
                    <div
                      key={ev.eventId}
                      style={{
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute z-20"
                    >
                      {isOpen ? (
                        <Link
                          to={`/register?eventId=${encodeURIComponent(ev.eventId)}`}
                          aria-label={`Register for ${ev.eventName} (${ruleLabel})`}
                          onMouseEnter={() => setHoveredEvent(ev)}
                          onMouseLeave={() => setHoveredEvent(null)}
                          onFocus={() => setHoveredEvent(ev)}
                          onBlur={() => setHoveredEvent(null)}
                          className={`glass-card group flex min-h-[60px] items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                            isHovered
                              ? `scale-105 border-cyan-300 bg-gradient-to-r from-blue-600/35 to-cyan-500/25 ${visual.glow}`
                              : 'border-blue-500/30 hover:scale-105 hover:border-cyan-300'
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${visual.iconColor}`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="whitespace-nowrap">
                            <span className="flex items-center gap-1.5 font-display text-sm font-bold tracking-wide text-white">
                              {ev.eventName}
                              <ArrowRight className="h-3.5 w-3.5 text-cyan-300 transition-transform group-hover:translate-x-0.5" />
                            </span>
                            <span className="mt-0.5 block text-[11px] text-cyan-200/85">
                              {ruleLabel} • ₹{ev.registrationFee ?? SYMPOSIUM_FEE_PER_HEAD}
                            </span>
                          </span>
                        </Link>
                      ) : (
                        <div className="glass-card flex min-h-[60px] cursor-not-allowed items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 opacity-60">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${visual.iconColor}`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="whitespace-nowrap">
                            <span className="block font-display text-sm font-bold text-white">
                              {ev.eventName}
                            </span>
                            <span className="block text-[11px] text-red-300">
                              Closed
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </ZigZagReveal>
          </div>
        )}
      </div>
    </section>
  );
};
