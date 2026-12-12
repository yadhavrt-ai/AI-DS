import React from 'react';
import { Calendar, IndianRupee, Layers, Trophy } from 'lucide-react';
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

  const highlights = [
    {
      label: 'Featured Events',
      value: events.length,
      sub: 'AI NOVATIVE, MYSTERY MIND, MIND DECODE, BRAIN VOLT, CLIP WARS',
      icon: Layers,
    },
    {
      label: 'Total Prize Pool',
      value: `₹${SYMPOSIUM_PRIZE_POOL.toLocaleString('en-IN')}`,
      sub: 'Grand symposium awards',
      icon: Trophy,
    },
    {
      label: 'Registration Fee',
      value: `₹${SYMPOSIUM_FEE_PER_HEAD}`,
      sub: 'Per head / participant',
      icon: IndianRupee,
    },
    {
      label: 'Event Date',
      value: formattedDate,
      sub: `Status: ${settings.registrationStatus === 'open' ? 'Registrations Open' : 'Closed'}`,
      icon: Calendar,
    },
  ];

  return (
    <section
      id="about"
      className="relative overflow-x-hidden border-b border-blue-500/15 bg-[#030712] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ZigZagReveal direction="left">
          <div className="mx-auto max-w-3xl text-left md:text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              About the Symposium
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Where <span className="text-cyber-gradient">Future Builders</span> Compete.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-zinc-300">
              <strong className="text-white">Tech Fest 2027</strong> (
              {settings.collegeName}) brings together student engineers, creative editors,
              and rapid problem-solvers on{' '}
              <strong className="text-cyan-300">{formattedDate}</strong>.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Featuring five flagship competitions—AI NOVATIVE, MYSTERY MIND, MIND DECODE,
              BRAIN VOLT, and CLIP WARS—with a ₹50,000 Total Prize Pool and ₹200 per head
              registration.
            </p>
          </div>
        </ZigZagReveal>

        {/* Highlights Bar */}
        <div className="mt-12 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((item, idx) => (
            <ZigZagReveal
              key={item.label}
              index={idx}
              delayMs={idx * 90}
              innerClassName="h-full"
            >
              <div className="glass-card h-full rounded-2xl border border-blue-500/20 p-5 transition-colors hover:border-cyan-400/45 sm:p-6">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    {item.label}
                  </span>
                  <item.icon className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                  {item.value}
                </div>
                <p className="mt-1 text-xs text-zinc-400">{item.sub}</p>
              </div>
            </ZigZagReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
