import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, IndianRupee, Mail, Phone } from 'lucide-react';
import { ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import {
  EVENT_LEADERS,
  SYMPOSIUM_FEE_PER_HEAD,
  SYMPOSIUM_SUPPORT_EMAIL,
} from '../lib/seedData';
import type { SymposiumSettings } from '../types';

interface ContactSectionProps {
  settings: SymposiumSettings;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const supportEmail = settings.contactEmail || SYMPOSIUM_SUPPORT_EMAIL;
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
    <section
      id="contact"
      className="overflow-x-hidden border-b border-blue-500/15 bg-[#02040a] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <ZigZagReveal direction="left">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                  Contact Us
                </span>
                <ScrollMaskText delay={0.06}>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                    Have Questions? <span className="text-cyber-gradient">Reach Out.</span>
                  </h2>
                </ScrollMaskText>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Need help with event rules, team registrations, or college delegations? Write to our official support address or call an Event Leader directly.
                </p>
              </div>
            </ZigZagReveal>

            <div className="mt-8 space-y-4">
              <ZigZagReveal direction="left" delayMs={80}>
                <a
                  href={`mailto:${supportEmail}`}
                  className="glass-card card-cinematic flex min-h-[64px] items-center gap-4 rounded-2xl border border-cyan-400/25 p-4 hover:border-cyan-400/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10">
                    <Mail className="h-5 w-5 text-cyan-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs uppercase tracking-wider text-zinc-400">
                      Support Email
                    </div>
                    <div className="break-all text-sm font-semibold text-white">
                      {supportEmail}
                    </div>
                  </div>
                </a>
              </ZigZagReveal>

              <ZigZagReveal direction="right" delayMs={150}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {EVENT_LEADERS.map((leader) => (
                    <a
                      key={leader.phone}
                      href={`tel:+91${leader.phone}`}
                      className="glass-card card-cinematic flex min-h-[64px] items-center gap-3.5 rounded-2xl border border-blue-500/20 p-4 hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10">
                        <Phone className="h-4 w-4 text-blue-300" />
                      </div>
                      <div>
                        <div className="text-xs text-zinc-400">{leader.name}</div>
                        <div className="text-sm font-semibold text-white">
                          {leader.phone}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </ZigZagReveal>

              <ZigZagReveal direction="left" delayMs={220}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="glass-card flex items-center gap-3.5 rounded-2xl border border-blue-500/20 p-4">
                    <Calendar className="h-5 w-5 text-blue-300" />
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Event Date
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {formattedDate}
                      </div>
                    </div>
                  </div>
                  <div className="glass-card flex items-center gap-3.5 rounded-2xl border border-blue-500/20 p-4">
                    <IndianRupee className="h-5 w-5 text-cyan-300" />
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Registration Fee
                      </div>
                      <div className="text-sm font-semibold text-white">
                        ₹{SYMPOSIUM_FEE_PER_HEAD} per head
                      </div>
                    </div>
                  </div>
                </div>
              </ZigZagReveal>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ZigZagReveal direction="right" delayMs={120}>
              <div className="glass-card rounded-3xl border border-blue-400/30 p-7 sm:p-10">
                <span className="inline-flex items-center rounded-full border border-blue-400/35 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-cyan-200">
                  College Symposium 2027
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
                  Reserve Your Symposium Pass
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  Choose from AI NOVATIVE, MYSTERY MIND, MIND DECODE, BRAIN VOLT, or
                  CLIP WARS and receive your official Registration ID immediately.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/register"
                    className="btn-cinematic inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-7 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    Register Now
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={`mailto:${supportEmail}?subject=Symposium%202027%20Inquiry`}
                    className="btn-cinematic inline-flex min-h-[48px] items-center gap-2 rounded-full border border-blue-400/30 px-6 py-3 text-sm font-medium text-white hover:border-cyan-400/60 hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    Email Support
                  </a>
                </div>
              </div>
            </ZigZagReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
