import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardEdit,
  IndianRupee,
  MousePointerClick,
} from 'lucide-react';
import { ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import { useResponsiveMotion } from '../hooks/useResponsiveMotion';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';

const STEPS = [
  {
    step: '01',
    title: 'Choose Your Event',
    desc: 'Select from AI NOVATIVE, MYSTERY MIND, MIND DECODE, BRAIN VOLT, or CLIP WARS.',
    icon: MousePointerClick,
  },
  {
    step: '02',
    title: 'Enter Participant Details',
    desc: 'Fill in your college info and teammates matching the event team-size rule.',
    icon: ClipboardEdit,
  },
  {
    step: '03',
    title: 'Verify Fee Breakdown',
    desc: `Review the transparent ₹${SYMPOSIUM_FEE_PER_HEAD} per head fee before submitting your pass.`,
    icon: IndianRupee,
  },
  {
    step: '04',
    title: 'Receive Official Pass ID',
    desc: 'Get your printable confirmation ID stored securely under your verified account.',
    icon: CheckCircle2,
  },
];

export const RegistrationProcessSection: React.FC = () => {
  const { prefersReducedMotion } = useResponsiveMotion();
  return (
    <section
      id="process"
      className="overflow-x-hidden border-b border-blue-500/15 bg-[#02040a] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ZigZagReveal direction="left">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                How It Works
              </span>
              <ScrollMaskText delay={0.06}>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  Registration <span className="text-cyber-gradient">Process</span>
                </h2>
              </ScrollMaskText>
            </div>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Start Registration Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </ZigZagReveal>

        <div className="relative mt-10 sm:mt-12">
          {/* Animated desktop connector line behind the 4 consecutive steps */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="pointer-events-none absolute left-8 right-8 top-11 hidden h-px bg-gradient-to-r from-blue-600/45 via-blue-400/55 to-cyan-400/45 lg:block"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {STEPS.map((item, idx) => (
              <ZigZagReveal
                key={item.step}
                index={idx}
                delayMs={idx * 110}
                innerClassName="h-full"
              >
                <div className="glass-card card-cinematic relative z-10 flex h-full min-w-0 flex-col rounded-2xl border border-blue-500/20 p-5 hover:border-cyan-400/50 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/35 bg-blue-500/15 text-cyan-300">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono-code text-xs font-bold text-blue-300">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              </ZigZagReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
