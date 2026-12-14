import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Crown, Medal, Sparkles, Trophy } from 'lucide-react';
import { CountUpMetric, ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import { SYMPOSIUM_PRIZE_POOL } from '../lib/seedData';
import type { PrizeDistribution, SymposiumEvent } from '../types';
import { formatINR } from '../utils/validation';

interface PrizePoolSectionProps {
  prizes: PrizeDistribution[];
  events: SymposiumEvent[];
}

export const PrizePoolSection: React.FC<PrizePoolSectionProps> = ({ prizes, events }) => {
  const overallPrize =
    prizes.find((p) => p.prizeId === 'overall' || !p.eventId) ?? null;

  const eventPrizes = prizes.filter(
    (p) => p.prizeId !== 'overall' && Boolean(p.eventId) && p.isPublished
  );

  const eventMap = new Map(events.map((e) => [e.eventId, e.eventName]));
  const totalPool = overallPrize?.totalPrizePool ?? SYMPOSIUM_PRIZE_POOL;

  const hasCustomTiers =
    overallPrize !== null &&
    (overallPrize.firstPrize !== null ||
      overallPrize.secondPrize !== null ||
      overallPrize.thirdPrize !== null);

  const tiers = [
    {
      rank: '1st Prize',
      subtitle: 'Champion Trophy & Cash Award',
      amount: overallPrize?.firstPrize ?? null,
      icon: Crown,
      highlight: true,
    },
    {
      rank: '2nd Prize',
      subtitle: 'Runner-Up Medal & Cash Award',
      amount: overallPrize?.secondPrize ?? null,
      icon: Medal,
      highlight: false,
    },
    {
      rank: '3rd Prize',
      subtitle: 'Second Runner-Up Medal & Cash Award',
      amount: overallPrize?.thirdPrize ?? null,
      icon: Award,
      highlight: false,
    },
  ];

  return (
    <section
      id="prize-pool"
      className="relative overflow-hidden border-b border-blue-500/15 bg-[#030712] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[440px] w-[760px] -translate-x-1/2 opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(245,158,11,0.28) 0%, rgba(37,99,235,0.34) 48%, rgba(34,211,238,0.18) 80%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ZigZagReveal direction="left">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Grand Symposium Rewards
            </div>

            <div className="mx-auto mb-7 flex h-28 w-28 items-center justify-center rounded-full border border-amber-400/50 bg-gradient-to-b from-amber-400/20 via-blue-500/15 to-[#02040a] shadow-[0_0_65px_rgba(37,99,235,0.25)]">
              <Trophy className="h-14 w-14 text-amber-300" strokeWidth={1.6} />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-cyan-300">
              TOTAL PRIZE POOL
            </p>

            <ScrollMaskText delay={0.08}>
              <div className="mt-3 font-display text-5xl font-extrabold tracking-tight text-gold-gradient sm:text-7xl md:text-8xl">
                <CountUpMetric target={totalPool} prefix="₹" durationMs={1250} />
              </div>
            </ScrollMaskText>

            <p className="mt-4 font-display text-lg font-medium tracking-wide text-zinc-200">
              Compete across all five flagship events and claim championship glory.
            </p>
          </div>
        </ZigZagReveal>

        {hasCustomTiers && (
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {tiers.map((tier, idx) => (
              <ZigZagReveal
                key={tier.rank}
                index={idx}
                delayMs={idx * 100}
                innerClassName="h-full"
              >
                <div
                  className={`glass-card relative flex h-full flex-col items-center rounded-2xl border p-8 text-center ${
                    tier.highlight
                      ? 'border-amber-400/50 shadow-[0_0_40px_rgba(245,158,11,0.12)]'
                      : 'border-blue-500/20'
                  }`}
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/10 text-amber-300">
                    <tier.icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{tier.rank}</h3>
                  <p className="mt-1 text-xs text-zinc-400">{tier.subtitle}</p>
                  <div className="mt-5 w-full rounded-xl border border-amber-400/25 bg-black/60 px-4 py-3">
                    <span className="font-display text-2xl font-bold text-gold-gradient">
                      {formatINR(tier.amount)}
                    </span>
                  </div>
                </div>
              </ZigZagReveal>
            ))}
          </div>
        )}

        {eventPrizes.length > 0 && (
          <ZigZagReveal direction="right" delayMs={120}>
            <div className="glass-card mt-12 rounded-2xl border border-amber-400/25 p-6 sm:p-8">
              <h3 className="font-display text-lg font-semibold text-amber-300">
                Event-Wise Prize Allocations
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {eventPrizes.map((ep) => (
                  <div
                    key={ep.prizeId}
                    className="rounded-xl border border-white/10 bg-black/60 p-4"
                  >
                    <div className="text-sm font-semibold text-white">
                      {ep.eventId ? eventMap.get(ep.eventId) ?? ep.eventId : ep.title}
                    </div>
                    <div className="mt-1 text-xs text-amber-300">
                      Pool: ₹{ep.totalPrizePool.toLocaleString('en-IN')}
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-zinc-300">
                      <div className="flex justify-between">
                        <span>1st Prize</span>
                        <span className="font-semibold text-amber-200">
                          {formatINR(ep.firstPrize)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>2nd Prize</span>
                        <span className="font-semibold text-amber-200">
                          {formatINR(ep.secondPrize)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>3rd Prize</span>
                        <span className="font-semibold text-amber-200">
                          {formatINR(ep.thirdPrize)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ZigZagReveal>
        )}

        <ZigZagReveal direction="right" delayMs={140}>
          <div className="mt-12 text-center">
            <Link
              to="/register"
              className="btn-cinematic inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-8 py-3.5 text-sm font-bold text-white shadow-[0_0_30px_rgba(37,99,235,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Register Now &amp; Compete
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </ZigZagReveal>
      </div>
    </section>
  );
};
