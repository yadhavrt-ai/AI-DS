import React, { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  LogOut,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { auth, db, googleProvider, isFirebaseConfigured } from './firebase';
import type {
  EventControl,
  RegistrationRecord,
  SignedInParticipant,
} from './types';
import {
  calculateRegistrationFee,
  detectDuplicates,
  exportRegistrationsCSV,
  FEE_PER_HEAD,
  getEventDisplayName,
  getMemberCount,
  OFFICIAL_EVENTS,
} from './utils';

type Tab =
  | 'overview'
  | 'registrations'
  | 'logins'
  | 'duplicates'
  | 'activity'
  | 'controls';
type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'name_asc'
  | 'college_asc'
  | 'event_asc'
  | 'members_desc';

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return String(val);
}

function mapRegDoc(id: string, data: Record<string, unknown>): RegistrationRecord {
  const event = String(data.event ?? data.eventId ?? '');
  const name = String(data.name ?? data.studentName ?? '');
  const phone = String(data.phone ?? '');
  const participationType = data.participationType === 'Team' ? 'Team' : 'Individual';

  const members = Array.isArray(data.members)
    ? (data.members as Array<Record<string, unknown>>).map((m) => ({
        name: String(m.name ?? ''),
        phone: String(m.phone ?? ''),
        department: typeof m.department === 'string' ? m.department : '',
        year: typeof m.year === 'string' ? m.year : '',
      }))
    : (() => {
        const legacyExtra = Array.isArray(data.teamMembers)
          ? (data.teamMembers as Array<Record<string, unknown>>).map((m) => ({
              name: String(m.name ?? ''),
              phone: String(m.phone ?? ''),
              department: typeof m.department === 'string' ? m.department : '',
              year: typeof m.year === 'string' ? m.year : '',
            }))
          : [];
        const leader =
          data.teamLeader && typeof data.teamLeader === 'object'
            ? (data.teamLeader as Record<string, unknown>)
            : null;
        return participationType === 'Team'
          ? [
              {
                name: String(leader?.name ?? name),
                phone: String(leader?.phone ?? phone),
                department: String(data.department ?? ''),
                year: String(data.year ?? ''),
              },
              ...legacyExtra,
            ]
          : [
              {
                name,
                phone,
                department: String(data.department ?? ''),
                year: String(data.year ?? ''),
              },
            ];
      })();

  return {
    registrationId: id,
    uid: String(data.uid ?? ''),
    name,
    email: String(data.email ?? ''),
    phone,
    college: String(data.college ?? data.collegeName ?? ''),
    department: String(data.department ?? ''),
    year: String(data.year ?? ''),
    event,
    eventName: getEventDisplayName(event),
    participationType,
    teamName: String(data.teamName ?? ''),
    members,
    createdAt: toIso(data.createdAt),
    status:
      data.status === 'cancelled' || data.registrationStatus === 'cancelled'
        ? 'cancelled'
        : 'confirmed',
  };
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return `${Math.max(1, diffSec)}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export const App: React.FC = () => {
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [loginBusy, setLoginBusy] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>('overview');
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [participants, setParticipants] = useState<SignedInParticipant[]>([]);
  const [eventControls, setEventControls] = useState<Record<string, 'open' | 'closed'>>({});
  const [symposiumOpen, setSymposiumOpen] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // Filters & sorting
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [onlyDuplicates, setOnlyDuplicates] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  // Modals
  const [viewing, setViewing] = useState<RegistrationRecord | null>(null);
  const [deleting, setDeleting] = useState<RegistrationRecord | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Verify custom claim on auth state change
  useEffect(() => {
    if (!auth || !isFirebaseConfigured) {
      setCheckingAuth(false);
      return;
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setAdminUser(null);
        setCheckingAuth(false);
        return;
      }

      try {
        const token = await firebaseUser.getIdTokenResult(true);
        if (token.claims.admin === true) {
          setAdminUser(firebaseUser);
          setAuthError(null);
        } else {
          await signOut(auth!);
          setAdminUser(null);
          setAuthError(
            'Access denied. This Google account does not have the admin custom claim.'
          );
        }
      } catch {
        await signOut(auth!);
        setAdminUser(null);
        setAuthError('Unable to verify admin authorization. Signed out.');
      } finally {
        setCheckingAuth(false);
      }
    });
  }, []);

  // Subscribe to Firestore collections only after admin claim verified
  useEffect(() => {
    if (!adminUser || !db) return;

    // Query without orderBy so legacy docs missing createdAt are never silently dropped; sort client-side
    const unsubRegs = onSnapshot(
      collection(db, 'registrations'),
      (snap) => {
        const items = snap.docs
          .map((d) => mapRegDoc(d.id, d.data()))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setRegistrations(items);
        setDataError(null);
      },
      (err) => setDataError(`Firestore registrations error: ${err.message}`)
    );

    const unsubParticipants = onSnapshot(
      collection(db, 'participants'),
      (snap) => {
        const items: SignedInParticipant[] = snap.docs
          .map((d) => ({
            uid: d.id,
            name: String(d.data().name ?? ''),
            email: String(d.data().email ?? ''),
            lastLoginAt: toIso(d.data().lastLoginAt),
          }))
          .sort((a, b) => b.lastLoginAt.localeCompare(a.lastLoginAt));
        setParticipants(items);
      },
      () => setParticipants([])
    );

    const unsubEvents = onSnapshot(collection(db, 'events'), (snap) => {
      const map: Record<string, 'open' | 'closed'> = {};
      snap.docs.forEach((d) => {
        map[d.id] = d.data().registrationStatus === 'closed' ? 'closed' : 'open';
      });
      setEventControls(map);
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'symposium'), (snap) => {
      if (snap.exists()) {
        setSymposiumOpen(snap.data().registrationStatus !== 'closed');
      }
    });

    return () => {
      unsubRegs();
      unsubParticipants();
      unsubEvents();
      unsubSettings();
    };
  }, [adminUser]);

  const handleGoogleLogin = async () => {
    if (!auth || !googleProvider) {
      setAuthError('Firebase is not configured in admin-app/.env.');
      return;
    }
    setLoginBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const token = await cred.user.getIdTokenResult(true);
      if (token.claims.admin !== true) {
        await signOut(auth);
        setAdminUser(null);
        setAuthError(
          `Access denied for ${cred.user.email ?? 'this account'}. Admin claim is missing.`
        );
      } else {
        setAdminUser(cred.user);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google login failed.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (auth) await signOut(auth);
    setAdminUser(null);
    setRegistrations([]);
  };

  const duplicateReport = useMemo(() => detectDuplicates(registrations), [registrations]);

  const uniqueColleges = useMemo(
    () => Array.from(new Set(registrations.map((r) => r.college).filter(Boolean))).sort(),
    [registrations]
  );

  // Per-event counts and fee totals calculated strictly as Rs.200 x members
  const stats = useMemo(() => {
    const active = registrations.filter((r) => r.status !== 'cancelled');
    const totalHeads = active.reduce((sum, r) => sum + getMemberCount(r), 0);
    const totalFee = active.reduce((sum, r) => sum + calculateRegistrationFee(r), 0);

    const perEvent = OFFICIAL_EVENTS.map((ev) => {
      const regs = active.filter((r) => r.event === ev.eventId);
      const heads = regs.reduce((sum, r) => sum + getMemberCount(r), 0);
      return {
        ...ev,
        registrationsCount: regs.length,
        headCount: heads,
        feeTotal: heads * FEE_PER_HEAD,
        status: eventControls[ev.eventId] ?? 'open',
      };
    });

    return {
      totalRegs: registrations.length,
      confirmedRegs: active.length,
      totalHeads,
      totalFee,
      perEvent,
    };
  }, [registrations, eventControls]);

  const filteredRegistrations = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = registrations.filter((r) => {
      if (eventFilter && r.event !== eventFilter) return false;
      if (collegeFilter && r.college !== collegeFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (onlyDuplicates && !duplicateReport.flaggedRegistrationIds.has(r.registrationId)) {
        return false;
      }
      if (q) {
        const hay = [
          r.registrationId,
          r.name,
          r.email,
          r.phone,
          r.college,
          r.department,
          r.teamName,
          r.eventName,
          ...r.members.map((m) => `${m.name} ${m.phone}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return a.createdAt.localeCompare(b.createdAt);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'college_asc':
          return a.college.localeCompare(b.college);
        case 'event_asc':
          return a.eventName.localeCompare(b.eventName);
        case 'members_desc':
          return getMemberCount(b) - getMemberCount(a);
        case 'date_desc':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });

    return list;
  }, [
    registrations,
    search,
    eventFilter,
    collegeFilter,
    statusFilter,
    onlyDuplicates,
    sortBy,
    duplicateReport.flaggedRegistrationIds,
  ]);

  const handleToggleRegStatus = async (rec: RegistrationRecord) => {
    if (!db) return;
    const next = rec.status === 'cancelled' ? 'confirmed' : 'cancelled';
    setActionBusy(true);
    try {
      await updateDoc(doc(db, 'registrations', rec.registrationId), {
        status: next,
      });
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!db || !deleting) return;
    setActionBusy(true);
    try {
      await deleteDoc(doc(db, 'registrations', deleting.registrationId));
      setDeleting(null);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete registration.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleEventOpen = async (ev: EventControl) => {
    if (!db) return;
    const current = eventControls[ev.eventId] ?? 'open';
    const next = current === 'open' ? 'closed' : 'open';
    await setDoc(
      doc(db, 'events', ev.eventId),
      {
        eventId: ev.eventId,
        eventName: ev.eventName,
        category: ev.category,
        description: ev.description,
        participationType: ev.participationType,
        minTeamSize: ev.minTeamSize,
        maxTeamSize: ev.maxTeamSize,
        teamRuleLabel: ev.teamRuleLabel,
        registrationFee: FEE_PER_HEAD,
        registrationStatus: next,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const handleToggleSymposiumOpen = async () => {
    if (!db) return;
    await setDoc(
      doc(db, 'settings', 'symposium'),
      {
        registrationStatus: symposiumOpen ? 'closed' : 'open',
      },
      { merge: true }
    );
  };

  const handleSeedOfficialEvents = async () => {
    if (!db) return;
    setActionBusy(true);
    try {
      const batch = writeBatch(db);
      for (const ev of OFFICIAL_EVENTS) {
        batch.set(
          doc(db, 'events', ev.eventId),
          {
            ...ev,
            registrationFee: FEE_PER_HEAD,
            coordinatorIds: [],
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      await batch.commit();
    } finally {
      setActionBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#030712] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="mt-3 text-xs uppercase tracking-widest text-zinc-400">
          Verifying Admin Token...
        </p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#030712] px-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-blue-500/25 bg-[#070d1f] p-8 shadow-[0_0_60px_rgba(37,99,235,0.2)]">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/aiqubit-logo.png"
              alt="Tech Fest 2027"
              className="h-14 w-14 rounded-full border border-cyan-400/40 object-cover"
            />
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Claim Protected
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">
              Tech Fest 2027 Admin
            </h1>
            <p className="mt-2 text-xs text-zinc-400">
              Restricted to authorised organisers with a server-signed{' '}
              <code className="text-cyan-300">admin: true</code> Firebase Auth claim.
            </p>
          </div>

          {authError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loginBusy}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:brightness-110 disabled:opacity-50"
          >
            {loginBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
            )}
            {loginBusy ? 'Verifying Admin Claim...' : 'Continue with Google'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#030712]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/images/aiqubit-logo.png"
              alt="Tech Fest 2027"
              className="h-9 w-9 rounded-full border border-cyan-400/40"
            />
            <div>
              <div className="text-sm font-bold tracking-wide text-white">
                Tech Fest 2027 — Organiser Console
              </div>
              <div className="text-[11px] text-zinc-400">
                Admin: {adminUser.email}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportRegistrationsCSV(registrations, 'techfest-2027-FULL-BACKUP')}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
            >
              <Download className="h-3.5 w-3.5" />
              Backup CSV ({registrations.length})
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8">
          {(
            [
              { id: 'overview', label: 'Overview & Fees', icon: LayoutDashboard },
              {
                id: 'registrations',
                label: `Registrations (${registrations.length})`,
                icon: ClipboardList,
              },
              {
                id: 'logins',
                label: `Logged-In Users (${participants.length})`,
                icon: Users,
              },
              {
                id: 'duplicates',
                label: `Duplicates (${duplicateReport.issues.length})`,
                icon: AlertTriangle,
              },
              { id: 'activity', label: 'Recent Activity', icon: Activity },
              { id: 'controls', label: 'Event Controls', icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-blue-600/25 text-cyan-300 ring-1 ring-cyan-400/40'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {dataError && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-200">
            {dataError}
          </div>
        )}

        {/* TAB 1: OVERVIEW & PER-EVENT FEES */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div
                onClick={() => setTab('logins')}
                className="cursor-pointer rounded-2xl border border-blue-400/25 bg-[#070d1f] p-5 hover:border-blue-400/50"
              >
                <div className="flex items-center justify-between text-xs text-blue-300">
                  <span>Logged-In Users</span>
                  <Users className="h-4 w-4" />
                </div>
                <div className="mt-2 text-3xl font-bold">{participants.length}</div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  Click to view all logins
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Active Registrations</span>
                  <ClipboardList className="h-4 w-4 text-blue-400" />
                </div>
                <div className="mt-2 text-3xl font-bold">{stats.confirmedRegs}</div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  {stats.totalRegs - stats.confirmedRegs} cancelled
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Participants (Heads)</span>
                  <Users className="h-4 w-4 text-cyan-400" />
                </div>
                <div className="mt-2 text-3xl font-bold">{stats.totalHeads}</div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  Counted dynamically from member arrays
                </div>
              </div>

              <div className="rounded-2xl border border-cyan-400/30 bg-[#070d1f] p-5">
                <div className="flex items-center justify-between text-xs text-cyan-300">
                  <span>Calculated Fee Total</span>
                  <IndianRupee className="h-4 w-4" />
                </div>
                <div className="mt-2 text-3xl font-bold text-cyan-300">
                  ₹{stats.totalFee.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  ₹{FEE_PER_HEAD} × {stats.totalHeads} participants
                </div>
              </div>

              <div
                onClick={() => setTab('duplicates')}
                className="cursor-pointer rounded-2xl border border-amber-400/25 bg-[#070d1f] p-5 hover:border-amber-400/50"
              >
                <div className="flex items-center justify-between text-xs text-amber-300">
                  <span>Duplicate Phone / Email Alerts</span>
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="mt-2 text-3xl font-bold text-amber-300">
                  {duplicateReport.issues.length}
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  Click to inspect overlapping entries
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold">Event-Wise Counts &amp; Calculated Fees</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Computed directly as ₹{FEE_PER_HEAD} × verified team headcount (never trusting stored totals).
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {stats.perEvent.map((ev) => (
                  <div
                    key={ev.eventId}
                    className="rounded-2xl border border-white/10 bg-[#070d1f] p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white">{ev.eventName}</h3>
                        <p className="text-[11px] text-zinc-400">{ev.teamRuleLabel}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          ev.status === 'open'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                      <div>
                        <div className="text-[10px] uppercase text-zinc-500">Teams / Regs</div>
                        <div className="text-lg font-bold">{ev.registrationsCount}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-zinc-500">Heads</div>
                        <div className="text-lg font-bold text-cyan-300">{ev.headCount}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-zinc-500">Fee Total</div>
                        <div className="text-lg font-bold text-emerald-300">
                          ₹{ev.feeTotal.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        exportRegistrationsCSV(
                          registrations.filter((r) => r.event === ev.eventId),
                          `techfest-${ev.eventId}`
                        )
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export {ev.eventName} CSV
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REGISTRATIONS TABLE */}
        {tab === 'registrations' && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#070d1f] p-4 md:grid-cols-6">
              <div className="relative md:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, reg ID, phone, email, team..."
                  className="w-full rounded-xl border border-white/15 bg-black/70 py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">All Events</option>
                {OFFICIAL_EVENTS.map((ev) => (
                  <option key={ev.eventId} value={ev.eventId}>
                    {ev.eventName}
                  </option>
                ))}
              </select>

              <select
                value={collegeFilter}
                onChange={(e) => setCollegeFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">All Colleges</option>
                {uniqueColleges.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">All Status</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="date_desc">Sort: Newest First</option>
                <option value="date_asc">Sort: Oldest First</option>
                <option value="name_asc">Sort: Student Name (A–Z)</option>
                <option value="college_asc">Sort: College (A–Z)</option>
                <option value="event_asc">Sort: Event Name</option>
                <option value="members_desc">Sort: Team Size</option>
              </select>

              <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-6">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-amber-300">
                  <input
                    type="checkbox"
                    checked={onlyDuplicates}
                    onChange={(e) => setOnlyDuplicates(e.target.checked)}
                    className="rounded"
                  />
                  Show only duplicate phone/email entries
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">
                    Showing {filteredRegistrations.length} of {registrations.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      exportRegistrationsCSV(filteredRegistrations, 'techfest-filtered')
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Filtered CSV
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#070d1f]">
              <table className="w-full min-w-[960px] text-left text-xs">
                <thead className="border-b border-white/10 bg-black/40 text-[11px] uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Student &amp; Team</th>
                    <th className="px-4 py-3">College &amp; Dept</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Heads / Fee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Registered</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-zinc-500">
                        No matching registrations found.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((rec) => {
                      const count = getMemberCount(rec);
                      const fee = calculateRegistrationFee(rec);
                      const isDup = duplicateReport.flaggedRegistrationIds.has(
                        rec.registrationId
                      );
                      return (
                        <tr key={rec.registrationId} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 font-semibold text-white">
                              <span>{rec.name}</span>
                              {isDup && (
                                <span
                                  title="Duplicate phone or email found across teams"
                                  className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300"
                                >
                                  DUP
                                </span>
                              )}
                            </div>
                            {rec.teamName && (
                              <div className="text-[11px] text-cyan-300">
                                Team: {rec.teamName}
                              </div>
                            )}
                            <div className="font-mono text-[10px] text-zinc-500">
                              {rec.registrationId}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-zinc-200">{rec.college}</div>
                            <div className="text-[11px] text-zinc-400">
                              {rec.department} • {rec.year}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div>{rec.phone}</div>
                            <div className="text-[11px] text-zinc-400">{rec.email}</div>
                          </td>
                          <td className="px-4 py-3 font-medium text-white">
                            {rec.eventName}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">
                              {count} {count === 1 ? 'member' : 'members'}
                            </div>
                            <div className="text-[11px] text-emerald-300">
                              ₹{fee.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleToggleRegStatus(rec)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                                rec.status === 'cancelled'
                                  ? 'bg-red-500/15 text-red-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              }`}
                              title="Click to toggle confirmed / cancelled"
                            >
                              {rec.status === 'cancelled' ? (
                                <XCircle className="h-3 w-3" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                              {rec.status}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-[11px] text-zinc-400">
                            {new Date(rec.createdAt).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewing(rec)}
                                className="rounded-lg border border-white/15 p-1.5 text-zinc-300 hover:bg-white/10"
                                title="View full details"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleting(rec)}
                                className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                                title="Delete registration"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2.5: LOGGED-IN USERS */}
        {tab === 'logins' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-5">
              <h2 className="text-lg font-bold">Logged-In Student Accounts ({participants.length})</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Tracks verified users who signed into the student portal, matched against their submitted event registrations.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#070d1f]">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-white/10 bg-black/40 text-[11px] uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Registered Events</th>
                    <th className="px-4 py-3">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center text-zinc-500">
                        No verified user logins recorded since tracking was enabled yet.
                      </td>
                    </tr>
                  ) : (
                    participants.map((p) => {
                      const userRegs = registrations.filter(
                        (r) =>
                          r.uid === p.uid ||
                          r.email.trim().toLowerCase() === p.email.trim().toLowerCase()
                      );
                      return (
                        <tr key={p.uid} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 font-semibold text-white">{p.name}</td>
                          <td className="px-4 py-3 text-zinc-300">{p.email}</td>
                          <td className="px-4 py-3">
                            {userRegs.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {userRegs.map((r) => (
                                  <span
                                    key={r.registrationId}
                                    className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300"
                                  >
                                    {r.eventName} ({getMemberCount(r)} heads)
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] text-zinc-400">
                                Logged in only (no event registered yet)
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-[11px] text-zinc-400">
                            {new Date(p.lastLoginAt).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DUPLICATE DETECTION */}
        {tab === 'duplicates' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-5">
              <h2 className="text-lg font-bold">Duplicate Phone &amp; Email Detection</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Flags any mobile number (including teammates) or email appearing in more than one active registration.
              </p>
            </div>

            {duplicateReport.issues.length === 0 ? (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-10 text-center text-sm text-emerald-300">
                No duplicate phones or emails detected across active registrations.
              </div>
            ) : (
              <div className="grid gap-4">
                {duplicateReport.issues.map((issue) => (
                  <div
                    key={issue.key}
                    className="rounded-2xl border border-amber-400/30 bg-[#070d1f] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                          Duplicate {issue.kind}
                        </span>
                        <span className="font-mono text-sm font-bold text-white">
                          {issue.value}
                        </span>
                      </div>
                      <span className="text-xs text-zinc-400">
                        Appears in {issue.occurrences.length} registrations
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {issue.occurrences.map((occ) => (
                        <div
                          key={occ.registrationId}
                          className="rounded-xl border border-white/10 bg-black/50 p-3 text-xs"
                        >
                          <div className="font-semibold text-white">
                            {occ.studentName}{' '}
                            <span className="text-cyan-300">({occ.role})</span>
                          </div>
                          <div className="mt-0.5 text-zinc-400">
                            {occ.eventName} • Team: {occ.teamName}
                          </div>
                          <div className="text-[11px] text-zinc-500">{occ.college}</div>
                          <div className="mt-1 font-mono text-[10px] text-zinc-500">
                            {occ.registrationId}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: RECENT ACTIVITY */}
        {tab === 'activity' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-5">
              <h2 className="text-lg font-bold">Recent Registration Activity</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Real-time feed ordered by newest submission timestamp.
              </p>
            </div>

            {registrations.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-10 text-center text-sm text-zinc-500">
                No registration activity yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {registrations.slice(0, 50).map((rec) => {
                  const heads = getMemberCount(rec);
                  return (
                    <div
                      key={rec.registrationId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070d1f] px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{rec.name}</span>{' '}
                        <span className="text-zinc-400">from</span>{' '}
                        <span className="text-zinc-200">{rec.college}</span>{' '}
                        <span className="text-zinc-400">registered for</span>{' '}
                        <span className="font-semibold text-cyan-300">{rec.eventName}</span>{' '}
                        <span className="text-zinc-400">
                          ({heads} {heads === 1 ? 'head' : 'heads'} • ₹
                          {(heads * FEE_PER_HEAD).toLocaleString('en-IN')})
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                        <span className="inline-flex items-center gap-1 text-cyan-200">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(rec.createdAt)}
                        </span>
                        <span>{new Date(rec.createdAt).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: EVENT & SYMPOSIUM CONTROLS */}
        {tab === 'controls' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#070d1f] p-6">
              <div>
                <h2 className="text-lg font-bold">Global Symposium Registrations</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Temporarily pause all new registrations across every event if needed.
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleSymposiumOpen}
                className={`rounded-full px-5 py-2.5 text-xs font-bold ${
                  symposiumOpen
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                    : 'bg-red-500/20 text-red-300 ring-1 ring-red-400/40'
                }`}
              >
                {symposiumOpen
                  ? 'Symposium OPEN (Click to Close)'
                  : 'Symposium CLOSED (Click to Open)'}
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#070d1f] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Individual Event Open/Close</h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Team size limits are enforced safely inside Firestore Rules.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={handleSeedOfficialEvents}
                  className="rounded-full border border-blue-400/40 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
                >
                  Sync Official 5 Events to Firestore
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {OFFICIAL_EVENTS.map((ev) => {
                  const status = eventControls[ev.eventId] ?? 'open';
                  return (
                    <div
                      key={ev.eventId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/50 p-4"
                    >
                      <div>
                        <div className="font-semibold text-white">{ev.eventName}</div>
                        <div className="text-xs text-zinc-400">{ev.teamRuleLabel}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleEventOpen(ev)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                          status === 'open'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        {status === 'open' ? 'OPEN — Click to Close' : 'CLOSED — Click to Open'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* View Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#070d1f] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-bold text-white">{viewing.name}</h3>
                <div className="font-mono text-[11px] text-zinc-400">
                  {viewing.registrationId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-xs text-zinc-300">
              <div>
                <strong>Event:</strong> {viewing.eventName} ({viewing.participationType})
              </div>
              {viewing.teamName && (
                <div>
                  <strong>Team Name:</strong> {viewing.teamName}
                </div>
              )}
              <div>
                <strong>College:</strong> {viewing.college}
              </div>
              <div>
                <strong>Department / Year:</strong> {viewing.department} • {viewing.year}
              </div>
              <div>
                <strong>Primary Contact:</strong> {viewing.phone} • {viewing.email}
              </div>
              <div>
                <strong>Calculated Fee:</strong> ₹
                {calculateRegistrationFee(viewing).toLocaleString('en-IN')} (
                {getMemberCount(viewing)} × ₹{FEE_PER_HEAD})
              </div>

              <div className="mt-3 border-t border-white/10 pt-3">
                <div className="font-semibold text-white">All Members:</div>
                <ul className="mt-2 space-y-1.5">
                  {viewing.members.map((m, idx) => (
                    <li
                      key={idx}
                      className="flex justify-between rounded-lg bg-black/50 px-3 py-2"
                    >
                      <span>
                        {idx + 1}. {m.name}
                      </span>
                      <span className="text-zinc-400">
                        {[m.phone, m.department, m.year].filter(Boolean).join(' • ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#070d1f] p-6">
            <h3 className="text-lg font-bold text-white">Delete Registration?</h3>
            <p className="mt-2 text-xs text-zinc-400">
              This will permanently remove{' '}
              <strong className="text-white">{deleting.name}</strong> (
              {deleting.eventName}) from Firestore.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleDeleteConfirm}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
