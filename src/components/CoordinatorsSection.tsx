import React from 'react';
import { Award, GraduationCap, Phone, ShieldCheck, Users } from 'lucide-react';
import { ScrollMaskText } from './CinematicMotion';
import { ZigZagReveal } from './ZigZagReveal';
import {
  CORE_CREW,
  EVENT_LEADERS,
  FACULTY_COORDINATORS,
} from '../lib/seedData';
import type { Coordinator, SymposiumEvent } from '../types';

interface CoordinatorsSectionProps {
  coordinators: Coordinator[];
  events: SymposiumEvent[];
}

export const CoordinatorsSection: React.FC<CoordinatorsSectionProps> = ({
  coordinators,
  events,
}) => {
  const eventMap = new Map(events.map((e) => [e.eventId, e.eventName]));

  return (
    <section
      id="coordinators"
      className="overflow-x-hidden border-b border-blue-500/15 bg-[#030712] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ZigZagReveal direction="left">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Leadership &amp; Support
            </span>
            <ScrollMaskText delay={0.06}>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Organising Team &amp;{' '}
                <span className="text-cyber-gradient">Faculty Coordinators</span>
              </h2>
            </ScrollMaskText>
            <p className="mt-2 text-sm text-zinc-400">
              Meet our Faculty Coordinators, Core Crew, and Event Leaders guiding Tech
              Fest 2027.
            </p>
          </div>
        </ZigZagReveal>

        {/* Faculty Coordinators */}
        <div id="faculty-coordinators" className="mt-10 sm:mt-12">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            <GraduationCap className="h-4 w-4 shrink-0" />
            Faculty Coordinators
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {FACULTY_COORDINATORS.map((faculty, idx) => (
              <ZigZagReveal
                key={faculty.name}
                index={idx}
                delayMs={idx * 100}
                innerClassName="h-full"
              >
                <div className="glass-card card-cinematic flex h-full min-w-0 items-center justify-between gap-4 rounded-2xl border border-blue-400/30 p-5 hover:border-cyan-400/55 sm:p-6">
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-blue-400/35 bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                      {faculty.role}
                    </span>
                    <h3 className="mt-3 break-words font-display text-lg font-bold text-white sm:text-xl">
                      {faculty.name}
                    </h3>
                    <p className="mt-1 break-words text-xs font-medium text-zinc-300">
                      {faculty.designation}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-400/35 bg-blue-500/15 text-cyan-200 sm:h-12 sm:w-12">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                </div>
              </ZigZagReveal>
            ))}
          </div>
        </div>

        {/* Core Crew & Event Leaders */}
        <div className="mt-10 grid grid-cols-1 gap-8 sm:mt-12 lg:grid-cols-2 lg:gap-10">
          {/* Core Crew */}
          <div className="min-w-0">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Core Crew
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CORE_CREW.map((member, idx) => (
                <ZigZagReveal
                  key={member.name}
                  index={idx}
                  delayMs={idx * 100}
                  innerClassName="h-full"
                >
                  <div className="glass-card card-cinematic h-full min-w-0 rounded-2xl border border-blue-400/25 p-5 hover:border-blue-400/55">
                    <span className="inline-block rounded-full border border-blue-400/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                      {member.role}
                    </span>
                    <h3 className="mt-3 break-words font-display text-lg font-bold text-white">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400">{member.department}</p>
                  </div>
                </ZigZagReveal>
              ))}
            </div>
          </div>

          {/* Event Leaders */}
          <div className="min-w-0">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
              <Award className="h-4 w-4 shrink-0" />
              Event Leaders
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {EVENT_LEADERS.map((leader, idx) => (
                <ZigZagReveal
                  key={leader.name}
                  index={idx}
                  delayMs={idx * 100}
                  innerClassName="h-full"
                >
                  <div className="glass-card card-cinematic h-full min-w-0 rounded-2xl border border-cyan-400/25 p-5 hover:border-cyan-400/55">
                    <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
                      {leader.role}
                    </span>
                    <h3 className="mt-3 break-words font-display text-lg font-bold text-white">
                      {leader.name}
                    </h3>
                    <div className="mt-3">
                      <a
                        href={`tel:+91${leader.phone}`}
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-white hover:text-cyan-300"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-cyan-300" />
                        <span>{leader.phone}</span>
                      </a>
                    </div>
                  </div>
                </ZigZagReveal>
              ))}
            </div>
          </div>
        </div>

        {/* Additional Firestore-managed coordinators (email display omitted per requirement) */}
        {coordinators.length > 0 && (
          <div className="mt-12">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-zinc-300">
              <Users className="h-4 w-4 text-cyan-300" />
              Event-Specific Coordinators
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {coordinators.map((coord, idx) => {
                const assignedNames = coord.assignedEvents
                  .map((id) => eventMap.get(id) ?? id)
                  .filter(Boolean);
                return (
                  <ZigZagReveal
                    key={coord.coordinatorId}
                    index={idx}
                    delayMs={idx * 90}
                    innerClassName="h-full"
                  >
                    <div className="glass-card h-full min-w-0 rounded-2xl border border-blue-500/20 p-5">
                      <h3 className="break-words font-display text-base font-bold text-white">
                        {coord.name}
                      </h3>
                      <p className="text-xs text-zinc-400">{coord.department}</p>
                      {assignedNames.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {assignedNames.map((n) => (
                            <span
                              key={n}
                              className="rounded-md border border-white/15 bg-black/40 px-2 py-0.5 text-[11px] text-zinc-200"
                            >
                              {n}
                            </span>
                          ))}
                        </div>
                      )}
                      {coord.phone && (
                        <div className="mt-3">
                          <a
                            href={`tel:+91${coord.phone}`}
                            className="inline-flex min-h-[44px] items-center gap-2 text-xs text-zinc-300 hover:text-cyan-300"
                          >
                            <Phone className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                            <span>{coord.phone}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </ZigZagReveal>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
