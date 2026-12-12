import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardEdit,
  IndianRupee,
  MousePointerClick,
} from 'lucide-react';
import { ZigZagReveal } from './ZigZagReveal';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';

const STEPS = [
  {
    step: '01',
    title: 'Select Your Event',
    desc: 'Pick from AI NOVATIVE, MYSTERY MIND, MIND DECODE, BRAIN VOLT, or CLIP WARS.',
    icon: MousePointerClick,
  },
  {
    step: '02',
    title: 'Enter Student & Team Details',
    desc: 'Provide your personal details and team members matching the event team rule.',
    icon: ClipboardEdit,
  },
  {
    step: '03',
    title: 'Review Fee Summary',
    desc: `Registration fee is ₹${SYMPOSIUM_FEE_PER_HEAD} per head, calculated transparently before submission.`,
    icon: IndianRupee,
  },
  {
    step: '04',
    title: 'Get Instant Confirmation ID',
    desc: 'Receive a unique printable Registration ID saved securely in Cloud Firestore.',
    icon: CheckCircle2,
  },
];

export const RegistrationProcessSection: React.FC = () => {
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
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Registration <span className="text-cyber-gradient">Process</span>
              </h2>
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
          {/* Subtle desktop connector line behind the 4 consecutive steps */}
          <div
            aria-hidden="true"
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
                <div className="glass-card relative z-10 flex h-full min-w-0 flex-col rounded-2xl border border-blue-500/20 p-5 transition-all hover:-translate-y-1 hover:border-cyan-400/50 sm:p-6">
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
