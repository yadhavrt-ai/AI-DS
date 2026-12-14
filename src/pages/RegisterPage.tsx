import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  IndianRupee,
  Loader2,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BackToTopButton } from '../components/CinematicMotion';
import { ZigZagReveal } from '../components/ZigZagReveal';
import { getTeamRuleLabel } from '../components/EventsSection';
import { useSymposiumData } from '../context/SymposiumDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SYMPOSIUM_FEE_PER_HEAD } from '../lib/seedData';
import {
  subscribeMyRegistrations,
  submitRegistration,
} from '../services/firestoreService';
import type {
  RegistrationRecord,
  SelectedParticipationType,
  TeamMember,
} from '../types';
import {
  OFFICIAL_EVENT_LIMITS,
  validateRegistrationInput,
} from '../utils/validation';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / Other'];

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { events, settings, loading: dataLoading, firebaseReady } = useSymposiumData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const initialEventId = searchParams.get('eventId') ?? '';
  const [eventId, setEventId] = useState<string>(initialEventId);
  const [participationType, setParticipationType] =
    useState<SelectedParticipationType>('Individual');

  // Personal Information
  const [studentName, setStudentName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('3rd Year');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Team Information
  const [teamName, setTeamName] = useState('');
  const [teamLeaderName, setTeamLeaderName] = useState('');
  const [teamLeaderPhone, setTeamLeaderPhone] = useState('');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [myRegistrations, setMyRegistrations] = useState<RegistrationRecord[]>([]);
  const prefilledRef = useRef(false);

  useEffect(() => {
    document.title = 'Tech Fest 2027 — Event Registration';
  }, []);

  // Load current student's own registrations to highlight already-registered events
  useEffect(() => {
    if (!user?.uid) {
      setMyRegistrations([]);
      return;
    }
    return subscribeMyRegistrations(user.uid, setMyRegistrations);
  }, [user?.uid]);

  // Pre-fill student name & email once from authenticated user when available
  useEffect(() => {
    if (!user || prefilledRef.current) return;
    prefilledRef.current = true;
    if (user.email) setEmail((prev) => prev || user.email || '');
    if (user.displayName) setStudentName((prev) => prev || user.displayName || '');
  }, [user]);

  // Sync URL eventId when events load
  useEffect(() => {
    if (!events.length) return;
    const paramId = searchParams.get('eventId');
    if (paramId && events.some((e) => e.eventId === paramId)) {
      setEventId(paramId);
      return;
    }
    if (!eventId || !events.some((e) => e.eventId === eventId)) {
      const firstOpen =
        events.find((e) => e.registrationStatus === 'open') ?? events[0];
      if (firstOpen) {
        setEventId(firstOpen.eventId);
      }
    }
  }, [events, searchParams, eventId]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.eventId === eventId) ?? null,
    [events, eventId]
  );

  const existingRegistrationForEvent = useMemo(
    () =>
      selectedEvent
        ? myRegistrations.find((r) => r.eventId === selectedEvent.eventId) ?? null
        : null,
    [myRegistrations, selectedEvent]
  );

  const officialRule = selectedEvent
    ? OFFICIAL_EVENT_LIMITS[selectedEvent.eventId]
    : undefined;
  const minTeamSize = selectedEvent
    ? officialRule?.min ??
      selectedEvent.minTeamSize ??
      (selectedEvent.participationType === 'Team' ? 2 : 1)
    : 1;
  const maxTeamSize = selectedEvent
    ? officialRule?.max ?? selectedEvent.maxTeamSize
    : 1;
  const minAdditionalMembers =
    participationType === 'Team' ? Math.max(0, minTeamSize - 1) : 0;
  const maxAdditionalMembers =
    participationType === 'Team' ? Math.max(0, maxTeamSize - 1) : 0;

  // Enforce participation type and exact min/max team-member rows when selected event changes
  useEffect(() => {
    if (!selectedEvent) return;

    const minSize =
      selectedEvent.minTeamSize ??
      (selectedEvent.participationType === 'Team' ? 2 : 1);
    const maxSize = selectedEvent.maxTeamSize;

    if (selectedEvent.participationType === 'Individual' || maxSize === 1) {
      setParticipationType('Individual');
      setTeamMembers([]);
      return;
    }

    if (selectedEvent.participationType === 'Team') {
      setParticipationType('Team');
    }

    const minExtra = Math.max(0, minSize - 1);
    const maxExtra = Math.max(0, maxSize - 1);

    setTeamMembers((prev) => {
      let next = prev.slice(0, maxExtra);
      while (next.length < minExtra) {
        next = [...next, { name: '', department: '', year: '', phone: '' }];
      }
      return next;
    });
  }, [selectedEvent]);

  const participantCount =
    participationType === 'Team' ? 1 + teamMembers.length : 1;
  const feePerHead = selectedEvent?.registrationFee ?? SYMPOSIUM_FEE_PER_HEAD;
  const totalFee = participantCount * feePerHead;

  const handleAddMember = () => {
    if (teamMembers.length >= maxAdditionalMembers) return;
    setTeamMembers((prev) => [
      ...prev,
      { name: '', department: '', year: '', phone: '' },
    ]);
  };

  const handleRemoveMember = (idx: number) => {
    if (teamMembers.length <= minAdditionalMembers) return;
    setTeamMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMemberChange = (
    idx: number,
    field: keyof TeamMember,
    value: string
  ) => {
    setTeamMembers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!firebaseReady) {
      setSubmitError('Firebase is not configured. Please check your .env keys.');
      return;
    }

    if (!selectedEvent) {
      setErrors({ eventId: 'Please select an event.' });
      return;
    }

    const validationErrors = validateRegistrationInput({
      studentName,
      collegeName,
      department,
      year,
      email,
      phone,
      eventId: selectedEvent.eventId,
      participationType,
      teamName,
      teamLeaderName: teamLeaderName || studentName,
      teamLeaderPhone: teamLeaderPhone || phone,
      teamMembers,
      minTeamSize,
      maxTeamSize,
      allowedParticipation: selectedEvent.participationType,
      eventStatus: selectedEvent.registrationStatus,
      symposiumStatus: settings.registrationStatus,
    });

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      showToast('Please fix the highlighted fields before submitting.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitRegistration({
        studentName,
        collegeName,
        department,
        year,
        email,
        phone,
        eventId: selectedEvent.eventId,
        participationType,
        teamName,
        teamLeaderName: teamLeaderName || studentName,
        teamLeaderPhone: teamLeaderPhone || phone,
        teamMembers,
      });

      sessionStorage.setItem(
        `aiqubit_receipt_${created.registrationId}`,
        JSON.stringify(created)
      );

      showToast('Registration submitted successfully!', 'success');
      navigate(`/confirmation/${created.registrationId}`, {
        state: { registration: created },
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to complete registration.';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const symposiumClosed = settings.registrationStatus === 'closed';

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02040a] text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Link
          to="/symposium"
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-zinc-400 hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tech Fest Home
        </Link>

        <ZigZagReveal direction="left" immediate>
          <div className="mt-4">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Student Registration • 12 February 2027
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Register for <span className="text-cyber-gradient">Tech Fest 2027</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Select your event, follow its team-size rule, complete your details, and
              review the ₹{SYMPOSIUM_FEE_PER_HEAD} per head fee before submitting.
            </p>
          </div>
        </ZigZagReveal>

        {symposiumClosed && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
            <div>Symposium registrations are currently closed.</div>
          </div>
        )}

        {submitError && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
            <div>{submitError}</div>
          </div>
        )}

        {dataLoading ? (
          <div className="glass-card mt-12 flex flex-col items-center justify-center rounded-2xl border border-blue-500/20 p-12 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
            <p className="mt-3 text-sm">Loading events...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6 sm:space-y-8" noValidate>
            {/* 1. Event Selection */}
            <ZigZagReveal direction="right" delayMs={80} immediate>
              <section className="glass-card rounded-2xl border border-blue-500/20 p-5 sm:p-8">
                <h2 className="font-display text-lg font-semibold text-white">
                  1. Event Selection
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="eventId"
                      className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                    >
                      Select Event *
                    </label>
                    <select
                      id="eventId"
                      value={eventId}
                      onChange={(e) => setEventId(e.target.value)}
                      className="mt-2 min-h-[46px] w-full rounded-xl border border-blue-500/25 bg-black/70 px-3.5 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="">-- Choose an event --</option>
                      {events.map((ev) => (
                        <option key={ev.eventId} value={ev.eventId}>
                          {ev.eventName} ({getTeamRuleLabel(ev)})
                          {ev.registrationStatus === 'closed' ? ' — Closed' : ''}
                        </option>
                      ))}
                    </select>
                    {errors.eventId && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.eventId}</p>
                    )}
                  </div>
                </div>

                {selectedEvent && (
                  <div className="mt-5 rounded-xl border border-cyan-400/25 bg-black/60 p-4 text-xs text-zinc-300">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {selectedEvent.eventName}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-blue-400/35 bg-blue-500/15 px-3 py-0.5 text-[11px] font-semibold text-blue-200">
                          {getTeamRuleLabel(selectedEvent)}
                        </span>
                        <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-0.5 text-[11px] font-semibold text-cyan-200">
                          ₹{feePerHead} per head
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-zinc-400">{selectedEvent.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <Link
                        to={`/symposium/events/${encodeURIComponent(
                          selectedEvent.eventId
                        )}`}
                        className="text-[11px] font-semibold text-cyan-300 underline-offset-2 hover:underline"
                      >
                        View Event Details →
                      </Link>
                    </div>
                  </div>
                )}

                {existingRegistrationForEvent && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                    <div>
                      <div className="font-semibold text-emerald-300">
                        Already Registered for {selectedEvent?.eventName}
                      </div>
                      <div className="mt-1 text-zinc-300">
                        Registration ID:{' '}
                        <span className="font-mono-code text-white">
                          {existingRegistrationForEvent.registrationId}
                        </span>
                      </div>
                    </div>
                    <Link
                      to={`/confirmation/${encodeURIComponent(
                        existingRegistrationForEvent.registrationId
                      )}`}
                      state={{ registration: existingRegistrationForEvent }}
                      className="rounded-full bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
                    >
                      View / Print Pass →
                    </Link>
                  </div>
                )}

                {selectedEvent && (
                  <div className="mt-5">
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Participation Mode *
                    </label>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {(['Individual', 'Team'] as const).map((mode) => {
                        const allowed =
                          selectedEvent.participationType === 'Both' ||
                          selectedEvent.participationType === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            disabled={!allowed}
                            onClick={() => setParticipationType(mode)}
                            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                              !allowed
                                ? 'cursor-not-allowed border-white/5 bg-zinc-900/50 text-zinc-600'
                                : participationType === mode
                                  ? 'border-cyan-400 bg-gradient-to-r from-blue-600/30 via-blue-500/25 to-cyan-500/25 text-white'
                                  : 'border-white/15 bg-black/60 text-zinc-300 hover:border-white/35'
                            }`}
                          >
                            {mode === 'Team' ? (
                              <Users className="h-4 w-4 text-cyan-300" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                            )}
                            {mode}
                          </button>
                        );
                      })}
                    </div>
                    {errors.participationType && (
                      <p className="mt-1.5 text-xs text-red-400">
                        {errors.participationType}
                      </p>
                    )}
                  </div>
                )}
              </section>
            </ZigZagReveal>

            {/* 2. Student Information */}
            <ZigZagReveal direction="left" delayMs={120}>
              <section className="glass-card rounded-2xl border border-blue-500/20 p-5 sm:p-8">
                <h2 className="font-display text-lg font-semibold text-white">
                  2. Student Details
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Arjun Kumar"
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                    {errors.studentName && (
                      <p className="mt-1 text-xs text-red-400">{errors.studentName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      College Name *
                    </label>
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="e.g., Karpagam Academy"
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                    {errors.collegeName && (
                      <p className="mt-1 text-xs text-red-400">{errors.collegeName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Department *
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g., AI & DS / CSE"
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                    {errors.department && (
                      <p className="mt-1 text-xs text-red-400">{errors.department}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Year of Study *
                    </label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    {errors.year && (
                      <p className="mt-1 text-xs text-red-400">{errors.year}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.edu"
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Phone Number (10-digit India) *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                    )}
                  </div>
                </div>
              </section>
            </ZigZagReveal>

            {/* 3. Team Information (enforces min & max team size rules) */}
            {participationType === 'Team' && selectedEvent && (
              <ZigZagReveal direction="right" delayMs={140}>
                <section className="glass-card rounded-2xl border border-blue-500/20 p-5 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-white">
                        3. Team Details ({getTeamRuleLabel(selectedEvent)})
                      </h2>
                      <p className="mt-1 text-xs text-zinc-400">
                        {minTeamSize === maxTeamSize
                          ? `${selectedEvent.eventName} requires exactly ${minTeamSize} members (Team Leader + ${minAdditionalMembers} teammates).`
                          : `${selectedEvent.eventName} requires ${minTeamSize}–${maxTeamSize} members (Team Leader + ${minAdditionalMembers}–${maxAdditionalMembers} teammates).`}
                      </p>
                    </div>
                    <span className="rounded-full border border-cyan-400/35 bg-blue-950/60 px-3 py-1 text-xs font-medium text-cyan-200">
                      Team Size: {participantCount} /{' '}
                      {minTeamSize === maxTeamSize
                        ? maxTeamSize
                        : `${minTeamSize}–${maxTeamSize}`}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Team Name *
                      </label>
                      <input
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g., Cyber Hawks"
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                      />
                      {errors.teamName && (
                        <p className="mt-1 text-xs text-red-400">{errors.teamName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Team Leader Name *
                      </label>
                      <input
                        type="text"
                        value={teamLeaderName}
                        onChange={(e) => setTeamLeaderName(e.target.value)}
                        placeholder={studentName || 'Leader full name'}
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                      />
                      {errors.teamLeaderName && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.teamLeaderName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Team Leader Phone *
                      </label>
                      <input
                        type="tel"
                        value={teamLeaderPhone}
                        onChange={(e) => setTeamLeaderPhone(e.target.value)}
                        placeholder={phone || '10-digit mobile'}
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-blue-500/20 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                      />
                      {errors.teamLeaderPhone && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.teamLeaderPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Team Members */}
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                        Teammates ({teamMembers.length} added • min{' '}
                        {minAdditionalMembers}, max {maxAdditionalMembers})
                      </span>
                      {maxAdditionalMembers > minAdditionalMembers && (
                        <button
                          type="button"
                          disabled={teamMembers.length >= maxAdditionalMembers}
                          onClick={handleAddMember}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Member
                        </button>
                      )}
                    </div>

                    {errors.teamMembers && (
                      <p className="mt-2 text-xs text-red-400">{errors.teamMembers}</p>
                    )}

                    {teamMembers.length === 0 ? (
                      <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-white/15 bg-black/40 p-4 text-xs text-zinc-500">
                        <UserPlus className="h-4 w-4" />
                        No additional teammates required.
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {teamMembers.map((member, idx) => {
                          const canRemove = teamMembers.length > minAdditionalMembers;
                          return (
                            <div
                              key={idx}
                              className="rounded-xl border border-blue-500/15 bg-black/60 p-4"
                            >
                              <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-semibold text-zinc-300">
                                  Member #{idx + 2}{' '}
                                  {idx < minAdditionalMembers ? '(Required)' : ''}
                                </span>
                                {canRemove && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveMember(idx)}
                                    className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Remove
                                  </button>
                                )}
                              </div>
                              <div className="grid gap-3 sm:grid-cols-4">
                                <div>
                                  <input
                                    type="text"
                                    value={member.name}
                                    onChange={(e) =>
                                      handleMemberChange(idx, 'name', e.target.value)
                                    }
                                    placeholder="Full Name *"
                                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                                  />
                                  {errors[`teamMember_${idx}_name`] && (
                                    <p className="mt-1 text-[11px] text-red-400">
                                      {errors[`teamMember_${idx}_name`]}
                                    </p>
                                  )}
                                </div>
                                <input
                                  type="text"
                                  value={member.department ?? ''}
                                  onChange={(e) =>
                                    handleMemberChange(idx, 'department', e.target.value)
                                  }
                                  placeholder="Department"
                                  className="min-h-[40px] w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                                />
                                <select
                                  value={member.year ?? ''}
                                  onChange={(e) =>
                                    handleMemberChange(idx, 'year', e.target.value)
                                  }
                                  className="min-h-[40px] w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                                >
                                  <option value="">Year (Optional)</option>
                                  {YEARS.map((y) => (
                                    <option key={y} value={y}>
                                      {y}
                                    </option>
                                  ))}
                                </select>
                                <div>
                                  <input
                                    type="tel"
                                    value={member.phone ?? ''}
                                    onChange={(e) =>
                                      handleMemberChange(idx, 'phone', e.target.value)
                                    }
                                    placeholder="Mobile (10-digit) *"
                                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                                  />
                                  {errors[`teamMember_${idx}_phone`] && (
                                    <p className="mt-1 text-[11px] text-red-400">
                                      {errors[`teamMember_${idx}_phone`]}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              </ZigZagReveal>
            )}

            {/* Clear Registration Fee Summary before submission */}
            <ZigZagReveal
              direction={participationType === 'Team' ? 'left' : 'right'}
              delayMs={160}
            >
              <section className="glass-card rounded-2xl border border-cyan-400/30 p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                      <IndianRupee className="h-4 w-4" />
                      Registration Fee Summary
                    </div>
                    <p className="mt-1 text-sm text-zinc-200">
                      ₹{feePerHead} per participant × {participantCount} participant
                      {participantCount === 1 ? '' : 's'}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Fee is payable at the official symposium registration desk.
                      Submitting this form registers your slot and does not process
                      online payment.
                    </p>
                  </div>

                  <div className="shrink-0 rounded-2xl border border-cyan-400/30 bg-black/70 px-6 py-4 text-left sm:text-right">
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Total Payable Fee
                    </div>
                    <div className="font-display text-3xl font-bold text-cyber-gradient">
                      ₹{totalFee.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </section>
            </ZigZagReveal>

            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-xs text-zinc-400">
                Each verified account may register once per event. Fee is payable at the venue registration desk.
              </p>
              <button
                type="submit"
                disabled={
                  submitting ||
                  symposiumClosed ||
                  selectedEvent?.registrationStatus === 'closed' ||
                  Boolean(existingRegistrationForEvent)
                }
                className="btn-cinematic inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-8 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(37,99,235,0.45)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Submitting Registration...' : 'Submit Registration'}
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer settings={settings} />
      <BackToTopButton />
    </div>
  );
};
