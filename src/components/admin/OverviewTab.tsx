import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Cpu,
  Database,
  Layers,
  Loader2,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ZigZagReveal } from '../ZigZagReveal';
import { seedInitialSymposiumData } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import type { RegistrationRecord, SymposiumEvent } from '../../types';

interface OverviewTabProps {
  registrations: RegistrationRecord[];
  events: SymposiumEvent[];
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ registrations, events }) => {
  const [seeding, setSeeding] = useState(false);
  const { showToast } = useToast();

  const stats = useMemo(() => {
    const eventCategoryMap = new Map(events.map((e) => [e.eventId, e.category]));
    const todayStr = new Date().toISOString().slice(0, 10);

    const uniqueStudentEmails = new Set(
      registrations.map((r) => r.email.toLowerCase())
    );

    let totalParticipantsIncludingTeam = 0;
    let techRegs = 0;
    let nonTechRegs = 0;
    let todayRegs = 0;

    for (const r of registrations) {
      totalParticipantsIncludingTeam +=
        1 + (Array.isArray(r.teamMembers) ? r.teamMembers.length : 0);

      const cat = r.eventCategory ?? eventCategoryMap.get(r.eventId);
      if (cat === 'Technical') techRegs++;
      if (cat === 'Non-Technical') nonTechRegs++;

      if (r.createdAt && r.createdAt.slice(0, 10) === todayStr) {
        todayRegs++;
      }
    }

    return {
      totalRegistrations: registrations.length,
      totalStudents: uniqueStudentEmails.size,
      totalParticipantsIncludingTeam,
      totalEvents: events.length,
      techRegs,
      nonTechRegs,
      todayRegs,
    };
  }, [registrations, events]);

  const eventBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of registrations) {
      counts.set(r.eventId, (counts.get(r.eventId) ?? 0) + 1);
    }
    return events.map((ev) => ({
      eventId: ev.eventId,
      eventName: ev.eventName,
      category: ev.category,
      status: ev.registrationStatus,
      count: counts.get(ev.eventId) ?? 0,
    }));
  }, [registrations, events]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedInitialSymposiumData();
      showToast(
        `Initialized: ${res.eventsAdded} events added${res.settingsCreated ? ', default settings' : ''}${res.prizeCreated ? ', ₹50,000 prize pool' : ''}.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to initialize sample data.',
        'error'
      );
    } finally {
      setSeeding(false);
    }
  };

  const cards = [
    {
      label: 'Total Registrations',
      value: stats.totalRegistrations,
      sub: `${stats.totalParticipantsIncludingTeam} total participants (incl. team members)`,
      icon: TrendingUp,
    },
    {
      label: 'Total Students',
      value: stats.totalStudents,
      sub: 'Unique registered student emails',
      icon: Users,
    },
    {
      label: 'Total Events',
      value: stats.totalEvents,
      sub: `${events.filter((e) => e.registrationStatus === 'open').length} currently open`,
      icon: Layers,
    },
    {
      label: 'Technical Registrations',
      value: stats.techRegs,
      sub: 'Across technical tracks',
      icon: Cpu,
    },
    {
      label: 'Non-Technical Registrations',
      value: stats.nonTechRegs,
      sub: 'Across non-technical tracks',
      icon: Sparkles,
    },
    {
      label: "Today's Registrations",
      value: stats.todayRegs,
      sub: new Date().toLocaleDateString('en-IN'),
      icon: Calendar,
    },
  ];

  return (
    <div className="space-y-8">
      {/* One-Click Seed Utility when events are empty */}
      {events.length === 0 && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/20 bg-zinc-950 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Initialize Sample Symposium Events &amp; Configuration
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              Your Firestore events collection is currently empty. Seed the 5 featured 2027
              events (CLIP WARS, AI NOVATE, DATA HUNT, MIND DECODE, BRAIN VOLT), default
              settings, and ₹50,000 prize pool container in one click.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black hover:bg-zinc-200 disabled:opacity-50"
          >
            {seeding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Seed Initial Data
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => (
          <ZigZagReveal key={card.label} index={idx} delayMs={idx * 80} innerClassName="h-full">
            <div className="h-full rounded-2xl border border-white/10 bg-zinc-950 p-6">
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {card.label}
                </span>
                <card.icon className="h-4 w-4 text-zinc-300" />
              </div>
              <div className="mt-3 font-display text-4xl font-bold text-white">
                {card.value}
              </div>
              <p className="mt-1 text-xs text-zinc-500">{card.sub}</p>
            </div>
          </ZigZagReveal>
        ))}
      </div>

      {/* Event-wise Registration Breakdown */}
      <div className="rounded-2xl border border-white/10 bg-zinc-950 p-6">
        <h3 className="font-display text-base font-semibold text-white">
          Event-Wise Registration Summary
        </h3>
        {eventBreakdown.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">No events configured yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {eventBreakdown.map((item) => (
              <div
                key={item.eventId}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black p-4"
              >
                <div>
                  <div className="text-sm font-medium text-white">{item.eventName}</div>
                  <div className="text-[11px] text-zinc-500">
                    {item.category} • {item.status}
                  </div>
                </div>
                <div className="font-mono-code text-xl font-bold text-white">
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
