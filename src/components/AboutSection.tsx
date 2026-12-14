import React from 'react';
import { Calendar, IndianRupee, Layers, Trophy } from 'lucide-react';
import { CountUpMetric, ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import {
  SYMPOSIUM_FEE_PER_HEAD,
  SYMPOSIUM_PRIZE_POOL,
} from '../lib/seedData';
import type { SymposiumEvent, SymposiumSettings } from '../types';

interface AboutSectionProps {
  events: SymposiumEvent[];
  settings: SymposiumSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ events, settings }) => {
  const formattedDate = (() => {
    const parsed = new Date(settings.eventDate);
    if (Number.isNaN(parsed.getTime())) return '12 February 2027';
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();

  return (
    <section
      id="about"
      className="relative overflow-x-clip border-b border-blue-500/15 bg-[#030712] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Sticky Editorial Overview on Desktop */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <ZigZagReveal direction="left">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                  About the Symposium
                </span>
                <ScrollMaskText delay={0.08}>
                  <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                    Where <span className="text-cyber-gradient">Future Builders</span> Compete.
                  </h2>
                </ScrollMaskText>
                <p className="mt-5 text-base leading-relaxed text-zinc-300">
                  <strong className="text-white">Tech Fest 2027</strong> (
                  {settings.collegeName}) brings student engineers, creative editors, and analytical problem-solvers together on{' '}
                  <strong className="text-cyan-300">{formattedDate}</strong>.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  Compete across five flagship events — AI NOVATIVE, MYSTERY MIND, MIND DECODE, BRAIN VOLT, and CLIP WARS — for a ₹{SYMPOSIUM_PRIZE_POOL.toLocaleString('en-IN')} Total Prize Pool with a ₹{SYMPOSIUM_FEE_PER_HEAD} per head registration fee.
                </p>
              </div>
            </ZigZagReveal>
          </div>

          {/* Staggered Metric Cards with Animated Counters */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <ZigZagReveal index={0} delayMs={40} innerClassName="h-full">
              <div className="glass-card card-cinematic h-full rounded-2xl border border-blue-500/20 p-6 hover:border-cyan-400/45">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Featured Events
                  </span>
                  <Layers className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                  <CountUpMetric target={events.length} />
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  AI NOVATIVE, MYSTERY MIND, MIND DECODE, BRAIN VOLT, CLIP WARS
                </p>
              </div>
            </ZigZagReveal>

            <ZigZagReveal index={1} delayMs={120} innerClassName="h-full">
              <div className="glass-card card-cinematic h-full rounded-2xl border border-blue-500/20 p-6 hover:border-cyan-400/45">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Total Prize Pool
                  </span>
                  <Trophy className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                  <CountUpMetric target={SYMPOSIUM_PRIZE_POOL} prefix="₹" />
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  Grand symposium cash prize awards
                </p>
              </div>
            </ZigZagReveal>

            <ZigZagReveal index={2} delayMs={200} innerClassName="h-full">
              <div className="glass-card card-cinematic h-full rounded-2xl border border-blue-500/20 p-6 hover:border-cyan-400/45">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Registration Fee
                  </span>
                  <IndianRupee className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                  <CountUpMetric target={SYMPOSIUM_FEE_PER_HEAD} prefix="₹" />
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  Per participant / per head
                </p>
              </div>
            </ZigZagReveal>

            <ZigZagReveal index={3} delayMs={280} innerClassName="h-full">
              <div className="glass-card card-cinematic h-full rounded-2xl border border-blue-500/20 p-6 hover:border-cyan-400/45">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Event Date
                  </span>
                  <Calendar className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                  {formattedDate}
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  Status: {settings.registrationStatus === 'open' ? 'Registrations Open' : 'Closed'}
                </p>
              </div>
            </ZigZagReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
