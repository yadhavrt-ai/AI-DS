import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Calendar, CheckCircle2, Layers, Trophy } from 'lucide-react';
import { ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import { useResponsiveMotion } from '../hooks/useResponsiveMotion';
import {
  SYMPOSIUM_FEE_PER_HEAD,
  SYMPOSIUM_PRIZE_POOL,
} from '../lib/seedData';
import type { SymposiumEvent, SymposiumSettings } from '../types';

interface EventTimelineSectionProps {
  events: SymposiumEvent[];
  settings: SymposiumSettings;
}

export const EventTimelineSection: React.FC<EventTimelineSectionProps> = ({
  events,
  settings,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = useResponsiveMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 70%'],
  });
  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  const formattedDate = (() => {
    const parsed = new Date(settings.eventDate);
    if (Number.isNaN(parsed.getTime())) return '12 February 2027';
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();

  const eventNamesList =
    events.length > 0
      ? events.map((e) => e.eventName).join(' • ')
      : 'AI NOVATIVE • MYSTERY MIND • MIND DECODE • BRAIN VOLT • CLIP WARS';

  const milestones = [
    {
      tag: settings.registrationStatus === 'open' ? 'Status: Open' : 'Status: Closed',
      title: 'Online Registrations',
      description: `Registration fee is ₹${SYMPOSIUM_FEE_PER_HEAD} per head. Students can register individually or as a team according to each event's rule.`,
      icon: CheckCircle2,
    },
    {
      tag: `${events.length} Competitions`,
      title: 'Featured Event Lineup',
      description: eventNamesList,
      icon: Layers,
    },
    {
      tag: `₹${SYMPOSIUM_PRIZE_POOL.toLocaleString('en-IN')} Total Pool`,
      title: 'Symposium Prize Pool',
      description: `Participants across the symposium events compete for a total prize pool of ₹${SYMPOSIUM_PRIZE_POOL.toLocaleString('en-IN')}.`,
      icon: Trophy,
    },
    {
      tag: formattedDate,
      title: 'Tech Fest 2027 Symposium Day',
      description: `Hosted at Karpagam Academy of Higher Education by the Department of Artificial Intelligence and Data Science.`,
      icon: Calendar,
    },
  ];

  return (
    <section
      id="timeline"
      className="relative overflow-x-hidden border-b border-blue-500/15 bg-[#02040a] py-16 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.4) 0%, rgba(34,211,238,0.18) 55%, transparent 80%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ZigZagReveal direction="left">
          <div className="mx-auto max-w-2xl text-left md:text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Symposium Journey
            </span>
            <ScrollMaskText delay={0.06}>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Event <span className="text-cyber-gradient">Timeline</span>
              </h2>
            </ScrollMaskText>
            <p className="mt-3 text-sm text-zinc-400">
              Key milestones leading up to {formattedDate}.
            </p>
          </div>
        </ZigZagReveal>

        <div ref={containerRef} className="relative mt-12 sm:mt-16">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-5 top-2 w-[2px] bg-blue-950/80 md:left-1/2 md:-translate-x-1/2"
          />

          <motion.div
            aria-hidden="true"
            style={{
              scaleY: prefersReducedMotion ? 1 : lineScaleY,
              transformOrigin: 'top',
            }}
            className="absolute bottom-2 left-5 top-2 w-[2px] bg-gradient-to-b from-blue-500 via-cyan-400 to-blue-400 shadow-[0_0_16px_rgba(34,211,238,0.75)] md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-8 md:space-y-12">
            {milestones.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="relative grid grid-cols-1 items-center md:grid-cols-2 md:gap-12"
                >
                  <div className="absolute left-5 top-6 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-cyan-300/70 bg-[#040b1a] text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.6)] md:left-1/2 md:top-1/2 md:-translate-y-1/2">
                    <Icon className="h-4 w-4" />
                  </div>

                  {!isLeft && <div className="hidden md:block" />}

                  <div
                    className={`pl-12 md:pl-0 ${
                      isLeft ? 'md:pr-8 md:text-right' : 'md:pl-8 md:text-left'
                    }`}
                  >
                    <ZigZagReveal
                      direction={isLeft ? 'left' : 'right'}
                      delayMs={idx * 90}
                    >
                      <div className="glass-card card-cinematic rounded-2xl border border-blue-500/25 p-5 shadow-[0_12px_36px_rgba(2,6,23,0.75)] hover:border-cyan-400/55 sm:p-6">
                        <span className="inline-block rounded-full border border-cyan-400/30 bg-blue-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                          {item.tag}
                        </span>
                        <h3 className="mt-3 font-display text-lg font-bold text-white sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                          {item.description}
                        </p>
                      </div>
                    </ZigZagReveal>
                  </div>

                  {isLeft && <div className="hidden md:block" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
