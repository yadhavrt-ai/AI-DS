import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  IndianRupee,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Logo } from './Logo';
import { ImageClipReveal, ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import { useResponsiveMotion } from '../hooks/useResponsiveMotion';
import { SYMPOSIUM_FEE_PER_HEAD, SYMPOSIUM_PRIZE_POOL } from '../lib/seedData';
import type { SymposiumSettings } from '../types';

interface HeroSectionProps {
  settings: SymposiumSettings;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export const HeroSection: React.FC<HeroSectionProps> = ({ settings }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { isDesktop, prefersReducedMotion } = useResponsiveMotion();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(settings.eventDate)
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.3]);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(settings.eventDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(settings.eventDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [settings.eventDate]);

  const formattedDate = (() => {
    const parsed = new Date(settings.eventDate);
    if (Number.isNaN(parsed.getTime())) return '12 February 2027';
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();

  const scrollToEvents = () => {
    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
  };

  const enableParallax = isDesktop && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[88vh] items-center justify-center overflow-hidden border-b border-blue-500/15 bg-[#02040a] py-16 sm:min-h-[92vh] sm:py-24"
    >
      <motion.div
        style={enableParallax ? { y: bgY } : undefined}
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-75"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[520px] w-[860px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.5) 0%, rgba(14,165,233,0.35) 45%, rgba(34,211,238,0.22) 75%, transparent 100%)',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04]"
      >
        <img
          src="/images/aiqubit-logo.png"
          alt=""
          className="h-[440px] w-[440px] rounded-full object-contain sm:h-[640px] sm:w-[640px]"
        />
      </div>

      <motion.div
        style={enableParallax ? { opacity: contentOpacity } : undefined}
        className="relative z-10 mx-auto w-full max-w-6xl px-4 text-center sm:px-6 lg:px-8"
      >
        {/* 1. Left: Badge + Logo */}
        <ZigZagReveal direction="left" delayMs={40} immediate>
          <div className="flex flex-col items-center">
            <div className="mb-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-cyan-400/35 bg-blue-950/30 px-4 py-1.5 text-xs font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span>Tech Fest • College Symposium 2027</span>
              <span className="text-white/30">|</span>
              <span className="text-blue-200">{formattedDate}</span>
            </div>

            <div className="relative mb-6 flex justify-center">
              <div
                aria-hidden="true"
                className="orbit-slow pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 rounded-full border border-dashed border-cyan-400/25 sm:h-44 sm:w-44"
              />
              <ImageClipReveal immediate delay={0.08}>
                <div className="rounded-full bg-gradient-to-tr from-blue-600 via-blue-400 to-cyan-400 p-[2px] shadow-[0_0_55px_rgba(37,99,235,0.45)]">
                  <Logo size="xl" className="border-0" />
                </div>
              </ImageClipReveal>
            </div>
          </div>
        </ZigZagReveal>

        {/* 2. Right: Title + Tagline */}
        <ZigZagReveal direction="right" delayMs={140} immediate>
          <div>
            <ScrollMaskText immediate delay={0.1}>
              <h1 className="font-display text-4xl font-bold tracking-[0.08em] text-white sm:text-6xl sm:tracking-[0.1em] md:text-8xl">
                Tech Fest <span className="text-cyber-gradient">2027</span>
              </h1>
            </ScrollMaskText>

            <p className="mt-4 font-display text-lg font-medium tracking-wide text-zinc-200 sm:text-2xl">
              Innovate. Compete. Celebrate.
            </p>
            <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
              National-level inter-collegiate symposium hosted by the Department of Artificial Intelligence &amp; Data Science, bringing builders and problem-solvers onto one competitive stage.
            </p>
          </div>
        </ZigZagReveal>

        {/* 3. Left: Symposium Highlights Pills */}
        <ZigZagReveal direction="left" delayMs={240} immediate>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <div className="glass-card inline-flex items-center gap-2 rounded-full border border-blue-400/35 px-4 py-2 text-xs font-medium text-white sm:text-sm">
              <Calendar className="h-4 w-4 text-blue-300" />
              <span>Event Date: {formattedDate}</span>
            </div>
            <div className="glass-card inline-flex items-center gap-2 rounded-full border border-sky-400/35 px-4 py-2 text-xs font-medium text-white sm:text-sm">
              <IndianRupee className="h-4 w-4 text-sky-300" />
              <span>Registration Fee: ₹{SYMPOSIUM_FEE_PER_HEAD} per head</span>
            </div>
            <div className="glass-card inline-flex items-center gap-2 rounded-full border border-cyan-400/45 px-4 py-2 text-xs font-semibold text-cyan-200 sm:text-sm">
              <Trophy className="h-4 w-4 text-cyan-300" />
              <span>Total Prize Pool: ₹{SYMPOSIUM_PRIZE_POOL.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </ZigZagReveal>

        {/* 4. Right: CTAs */}
        <ZigZagReveal direction="right" delayMs={340} immediate>
          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4">
            <Link
              to="/register"
              className="btn-cinematic group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-8 py-3.5 text-sm font-bold text-white shadow-[0_0_32px_rgba(37,99,235,0.45)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 sm:w-auto"
            >
              Register Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <button
              type="button"
              onClick={scrollToEvents}
              className="glass-card btn-cinematic inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-blue-400/30 px-8 py-3.5 text-sm font-semibold text-white hover:border-cyan-400/60 hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 sm:w-auto"
            >
              Explore Events
              <ChevronDown className="h-4 w-4 text-cyan-300" />
            </button>
          </div>
        </ZigZagReveal>

        {/* 5. Left: Countdown Timer */}
        <ZigZagReveal direction="left" delayMs={440} immediate>
          <div className="mx-auto mt-12 max-w-xl">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-300/80">
              {timeLeft.expired
                ? 'Symposium Day Has Arrived'
                : `Countdown to ${formattedDate}`}
            </p>
            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Minutes', value: timeLeft.minutes },
                { label: 'Seconds', value: timeLeft.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="glass-card card-cinematic rounded-2xl border border-blue-500/20 px-2 py-3.5 hover:border-cyan-400/45 sm:px-3 sm:py-4"
                >
                  <div className="font-mono-code text-cyber-gradient text-xl font-bold sm:text-4xl">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[9px] font-medium uppercase tracking-wider text-zinc-400 sm:text-[10px] sm:tracking-widest">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
              aria-label="Scroll down to explore symposium details"
              className="scroll-cue inline-flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-400 transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span>Scroll</span>
              <ChevronDown className="h-4 w-4 text-cyan-300" />
            </button>
          </div>
        </ZigZagReveal>
      </motion.div>
    </section>
  );
};
