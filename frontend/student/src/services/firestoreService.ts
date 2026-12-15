import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import {
  DEFAULT_OVERALL_PRIZE,
  DEFAULT_SETTINGS,
  SAMPLE_EVENTS,
  SYMPOSIUM_FEE_PER_HEAD,
  SYMPOSIUM_PRIZE_POOL,
} from '../lib/seedData';
import type {
  Coordinator,
  PrizeDistribution,
  RegistrationRecord,
  SelectedParticipationType,
  SymposiumEvent,
  SymposiumSettings,
  TeamMember,
} from '../types';
import {
  makeRegistrationDocId,
  normalizeEmail,
  normalizeIndianPhone,
  OFFICIAL_EVENT_LIMITS,
} from '../utils/validation';

function requireDb() {
  if (!db) {
    throw new Error('Firebase is not configured. Add your Firebase credentials in .env.');
  }
  return db;
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return String(val);
}

// ==================== EVENTS (READ ONLY) ====================

export function subscribeEvents(
  onData: (events: SymposiumEvent[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'events'),
    (snapshot) => {
      const items: SymposiumEvent[] = snapshot.docs.map((d) => {
        const data = d.data();
        const rule = OFFICIAL_EVENT_LIMITS[d.id];
        return {
          eventId: d.id,
          eventName: data.eventName ?? rule?.name ?? d.id,
          category: data.category ?? 'Technical',
          description: data.description ?? '',
          participationType: rule?.participation ?? data.participationType ?? 'Individual',
          minTeamSize: rule?.min ?? (typeof data.minTeamSize === 'number' ? data.minTeamSize : undefined),
          maxTeamSize: rule?.max ?? Number(data.maxTeamSize ?? 1),
          teamRuleLabel: typeof data.teamRuleLabel === 'string' ? data.teamRuleLabel : undefined,
          registrationFee: Number(data.registrationFee ?? SYMPOSIUM_FEE_PER_HEAD),
          coordinatorIds: Array.isArray(data.coordinatorIds) ? data.coordinatorIds : [],
          registrationStatus: data.registrationStatus ?? 'open',
          iconKey: data.iconKey,
          createdAt: toIsoString(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

// ==================== COORDINATORS (READ ONLY) ====================

export function subscribeCoordinators(
  onData: (coordinators: Coordinator[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'coordinators'),
    (snapshot) => {
      const items: Coordinator[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            coordinatorId: d.id,
            name: data.name ?? '',
            department: data.department ?? '',
            phone: data.phone ?? '',
            email: data.email ?? '',
            assignedEvents: Array.isArray(data.assignedEvents) ? data.assignedEvents : [],
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

// ==================== VERIFIED LOGIN TRACKING ====================

export async function recordParticipantLogin(firebaseUser: User): Promise<void> {
  if (!db || !firebaseUser.emailVerified || !firebaseUser.email) return;
  try {
    const cleanEmail = normalizeEmail(firebaseUser.email);
    const cleanName = (
      firebaseUser.displayName?.trim() ||
      cleanEmail.split('@')[0] ||
      'Participant'
    ).slice(0, 120);

    await setDoc(doc(db, 'participants', firebaseUser.uid), {
      uid: firebaseUser.uid,
      name: cleanName,
      email: cleanEmail,
      lastLoginAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking: login continues even if presence write is offline/pending
  }
}

// ==================== PRIZES (PUBLISHED READ ONLY) ====================

export function subscribePublishedPrizes(
  onData: (prizes: PrizeDistribution[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([DEFAULT_OVERALL_PRIZE]);
    return () => {};
  }
  const q = query(collection(db, 'prizes'), where('isPublished', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        prizeId: d.id,
        title: typeof d.data().title === 'string' ? d.data().title : undefined,
        totalPrizePool: Number(d.data().totalPrizePool ?? SYMPOSIUM_PRIZE_POOL),
        firstPrize: typeof d.data().firstPrize === 'number' ? d.data().firstPrize : null,
        secondPrize: typeof d.data().secondPrize === 'number' ? d.data().secondPrize : null,
        thirdPrize: typeof d.data().thirdPrize === 'number' ? d.data().thirdPrize : null,
        eventId: typeof d.data().eventId === 'string' ? d.data().eventId : null,
        isPublished: Boolean(d.data().isPublished),
        updatedAt: d.data().updatedAt ? toIsoString(d.data().updatedAt) : undefined,
      }));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

// ==================== SETTINGS (READ ONLY) ====================

export function subscribeSettings(
  onData: (settings: SymposiumSettings) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData(DEFAULT_SETTINGS);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'settings', 'symposium'),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(DEFAULT_SETTINGS);
        return;
      }
      const data = snapshot.data();
      onData({
        symposiumName: data.symposiumName ?? DEFAULT_SETTINGS.symposiumName,
        collegeName: data.collegeName ?? DEFAULT_SETTINGS.collegeName,
        eventDate: data.eventDate ?? DEFAULT_SETTINGS.eventDate,
        venue: data.venue ?? DEFAULT_SETTINGS.venue,
        registrationDeadline: data.registrationDeadline ?? DEFAULT_SETTINGS.registrationDeadline,
        contactEmail: data.contactEmail ?? DEFAULT_SETTINGS.contactEmail,
        contactPhone: data.contactPhone ?? DEFAULT_SETTINGS.contactPhone,
        registrationStatus: data.registrationStatus ?? 'open',
      });
    },
    (error) => {
      onError?.(error);
    }
  );
}

// ==================== STUDENT REGISTRATIONS ====================

function mapRegistrationDoc(id: string, data: Record<string, unknown>): RegistrationRecord {
  const eventId = String(data.event ?? data.eventId ?? '');
  const officialName =
    OFFICIAL_EVENT_LIMITS[eventId]?.name ??
    SAMPLE_EVENTS.find((e) => e.eventId === eventId)?.eventName ??
    eventId;
  const studentName = String(data.name ?? data.studentName ?? '');
  const phone = String(data.phone ?? '');
  const participationType =
    data.participationType === 'Team' ? 'Team' : 'Individual';

  // Support both hardened `members` array and legacy `teamMembers` + `teamLeader`
  const rawMembers = Array.isArray(data.members)
    ? (data.members as Array<Record<string, unknown>>).map((m) => ({
        name: String(m.name ?? ''),
        phone: String(m.phone ?? ''),
        department: typeof m.department === 'string' ? m.department : '',
        year: typeof m.year === 'string' ? m.year : '',
      }))
    : null;

  const legacyExtra = Array.isArray(data.teamMembers)
    ? (data.teamMembers as Array<Record<string, unknown>>).map((m) => ({
        name: String(m.name ?? ''),
        phone: String(m.phone ?? ''),
        department: typeof m.department === 'string' ? m.department : '',
        year: typeof m.year === 'string' ? m.year : '',
      }))
    : [];

  const legacyLeader =
    data.teamLeader && typeof data.teamLeader === 'object'
      ? (data.teamLeader as Record<string, unknown>)
      : null;

  const members: TeamMember[] =
    rawMembers ??
    (participationType === 'Team'
      ? [
          {
            name: String(legacyLeader?.name ?? studentName),
            phone: String(legacyLeader?.phone ?? phone),
            department: String(data.department ?? ''),
            year: String(data.year ?? ''),
          },
          ...legacyExtra,
        ]
      : [
          {
            name: studentName,
            phone,
            department: String(data.department ?? ''),
            year: String(data.year ?? ''),
          },
        ]);

  const teamLeader =
    participationType === 'Team' && members.length > 0
      ? { name: members[0].name, phone: members[0].phone }
      : null;

  const teamMembers = participationType === 'Team' ? members.slice(1) : [];

  return {
    registrationId: id,
    uid: String(data.uid ?? ''),
    studentName,
    collegeName: String(data.college ?? data.collegeName ?? ''),
    department: String(data.department ?? ''),
    year: String(data.year ?? ''),
    email: String(data.email ?? ''),
    phone,
    eventId,
    eventName: String(data.eventName ?? officialName),
    participationType,
    teamName: String(data.teamName ?? ''),
    teamLeader,
    teamMembers,
    members,
    createdAt: toIsoString(data.createdAt),
    registrationStatus:
      data.status === 'cancelled' || data.registrationStatus === 'cancelled'
        ? 'cancelled'
        : 'confirmed',
  };
}

export interface SubmitRegistrationPayload {
  studentName: string;
  collegeName: string;
  department: string;
  year: string;
  email: string;
  phone: string;
  eventId: string;
  participationType: SelectedParticipationType;
  teamName: string;
  teamLeaderName: string;
  teamLeaderPhone: string;
  teamMembers: TeamMember[];
}

export async function submitRegistration(
  payload: SubmitRegistrationPayload
): Promise<RegistrationRecord> {
  const firestore = requireDb();
  const currentUser = auth?.currentUser;

  if (!currentUser) {
    throw new Error('You must be signed in before registering for an event.');
  }
  await currentUser.reload();
  if (!currentUser.emailVerified) {
    throw new Error(
      'Please verify your email address first before submitting a registration.'
    );
  }
  // Ensure the ID token reflects latest email_verified status
  await currentUser.getIdToken(true);

  const officialRule = OFFICIAL_EVENT_LIMITS[payload.eventId];
  if (!officialRule) {
    throw new Error('Selected event is invalid.');
  }

  const uid = currentUser.uid;
  const regDocId = makeRegistrationDocId(uid, payload.eventId);
  const regRef = doc(firestore, 'registrations', regDocId);

  const normalizedEmail = normalizeEmail(payload.email);
  const normalizedPhone = normalizeIndianPhone(payload.phone);
  const normalizedDept = payload.department.trim();
  const normalizedYear = payload.year.trim();
  const normalizedCollege = payload.collegeName.trim();
  const normalizedName = payload.studentName.trim();

  let fallbackEventName = officialRule.name;

  await runTransaction(firestore, async (tx) => {
    const existingReg = await tx.get(regRef);
    if (existingReg.exists()) {
      throw new Error(
        `You have already registered for ${fallbackEventName} (ID: ${regDocId}). Only one registration per event is allowed per account.`
      );
    }

    const settingsSnap = await tx.get(doc(firestore, 'settings', 'symposium'));
    if (
      settingsSnap.exists() &&
      settingsSnap.data().registrationStatus === 'closed'
    ) {
      throw new Error('Symposium registrations are currently closed.');
    }

    const eventSnap = await tx.get(doc(firestore, 'events', payload.eventId));
    if (eventSnap.exists()) {
      const evData = eventSnap.data();
      if (evData.eventName) fallbackEventName = String(evData.eventName);
      if (evData.registrationStatus === 'closed') {
        throw new Error(`Registrations for "${fallbackEventName}" are currently closed.`);
      }
    }

    const members: TeamMember[] =
      officialRule.participation === 'Individual'
        ? [
            {
              name: normalizedName,
              phone: normalizedPhone,
              department: normalizedDept,
              year: normalizedYear,
            },
          ]
        : [
            {
              name: payload.teamLeaderName.trim() || normalizedName,
              phone: normalizeIndianPhone(payload.teamLeaderPhone || normalizedPhone),
              department: normalizedDept,
              year: normalizedYear,
            },
            ...payload.teamMembers.map((m) => ({
              name: m.name.trim(),
              phone: normalizeIndianPhone(m.phone || ''),
              department: (m.department ?? '').trim(),
              year: (m.year ?? '').trim(),
            })),
          ];

    if (members.length < officialRule.min || members.length > officialRule.max) {
      throw new Error(
        `${fallbackEventName} requires ${
          officialRule.min === officialRule.max
            ? `exactly ${officialRule.min}`
            : `${officialRule.min}–${officialRule.max}`
        } members (got ${members.length}).`
      );
    }

    // Matches exact hasOnly() whitelist in firestore.rules
    tx.set(regRef, {
      uid,
      name: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      college: normalizedCollege,
      department: normalizedDept,
      year: normalizedYear,
      event: payload.eventId,
      participationType: officialRule.participation,
      teamName:
        officialRule.participation === 'Team' ? payload.teamName.trim() : '',
      members: members.map((m) => ({
        name: m.name,
        phone: m.phone,
        department: m.department ?? '',
        year: m.year ?? '',
      })),
      createdAt: serverTimestamp(),
    });
  });

  const members: TeamMember[] =
    officialRule.participation === 'Individual'
      ? [
          {
            name: normalizedName,
            phone: normalizedPhone,
            department: normalizedDept,
            year: normalizedYear,
          },
        ]
      : [
          {
            name: payload.teamLeaderName.trim() || normalizedName,
            phone: normalizeIndianPhone(payload.teamLeaderPhone || normalizedPhone),
            department: normalizedDept,
            year: normalizedYear,
          },
          ...payload.teamMembers.map((m) => ({
            name: m.name.trim(),
            phone: normalizeIndianPhone(m.phone || ''),
            department: (m.department ?? '').trim(),
            year: (m.year ?? '').trim(),
          })),
        ];

  return {
    registrationId: regDocId,
    uid,
    studentName: normalizedName,
    collegeName: normalizedCollege,
    department: normalizedDept,
    year: normalizedYear,
    email: normalizedEmail,
    phone: normalizedPhone,
    eventId: payload.eventId,
    eventName: fallbackEventName,
    participationType: officialRule.participation,
    teamName: officialRule.participation === 'Team' ? payload.teamName.trim() : '',
    teamLeader:
      officialRule.participation === 'Team'
        ? { name: members[0].name, phone: members[0].phone }
        : null,
    teamMembers: officialRule.participation === 'Team' ? members.slice(1) : [],
    members,
    createdAt: new Date().toISOString(),
    registrationStatus: 'confirmed',
  };
}

export function subscribeMyRegistrations(
  uid: string,
  onData: (records: RegistrationRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db || !uid) {
    onData([]);
    return () => {};
  }
  // Query only by uid to avoid requiring a composite index; sort client-side.
  const q = query(collection(db, 'registrations'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapRegistrationDoc(d.id, d.data()))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function getMyRegistrationById(
  registrationId: string
): Promise<RegistrationRecord | null> {
  if (!db || !registrationId) return null;
  const snap = await getDoc(doc(db, 'registrations', registrationId));
  if (!snap.exists()) return null;
  return mapRegistrationDoc(snap.id, snap.data());
}
