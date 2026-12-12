import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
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
  generateRegistrationId,
  normalizeEmail,
  normalizeIndianPhone,
  sha256Hex,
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

// ==================== EVENTS ====================

export function subscribeEvents(
  onData: (events: SymposiumEvent[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'events'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SymposiumEvent[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          eventId: d.id,
          eventName: data.eventName ?? '',
          category: data.category ?? 'Technical',
          description: data.description ?? '',
          participationType: data.participationType ?? 'Individual',
          minTeamSize: typeof data.minTeamSize === 'number' ? data.minTeamSize : undefined,
          maxTeamSize: Number(data.maxTeamSize ?? 1),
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

export async function saveEvent(
  event: Omit<SymposiumEvent, 'createdAt'>,
  isNew: boolean
): Promise<void> {
  const firestore = requireDb();
  const ref = doc(firestore, 'events', event.eventId);
  if (isNew) {
    await setDoc(ref, {
      ...event,
      createdAt: serverTimestamp(),
    });
  } else {
    await updateDoc(ref, {
      eventName: event.eventName,
      category: event.category,
      description: event.description,
      participationType: event.participationType,
      maxTeamSize: event.maxTeamSize,
      registrationFee: event.registrationFee,
      coordinatorIds: event.coordinatorIds,
      registrationStatus: event.registrationStatus,
    });
  }
}

export async function deleteEvent(eventId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'events', eventId));
}

// ==================== COORDINATORS ====================

export function subscribeCoordinators(
  onData: (coordinators: Coordinator[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'coordinators'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Coordinator[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          coordinatorId: d.id,
          name: data.name ?? '',
          department: data.department ?? '',
          phone: data.phone ?? '',
          email: data.email ?? '',
          assignedEvents: Array.isArray(data.assignedEvents) ? data.assignedEvents : [],
        };
      });
      items.sort((a, b) => a.name.localeCompare(b.name));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function saveCoordinator(
  coordinator: Coordinator,
  allEvents: SymposiumEvent[]
): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  const coordRef = doc(firestore, 'coordinators', coordinator.coordinatorId);
  batch.set(coordRef, coordinator, { merge: true });

  // Sync event.coordinatorIds so both collections stay consistent
  for (const ev of allEvents) {
    const shouldHave = coordinator.assignedEvents.includes(ev.eventId);
    const currentlyHas = ev.coordinatorIds.includes(coordinator.coordinatorId);
    if (shouldHave !== currentlyHas) {
      const nextIds = shouldHave
        ? [...ev.coordinatorIds, coordinator.coordinatorId]
        : ev.coordinatorIds.filter((id) => id !== coordinator.coordinatorId);
      batch.update(doc(firestore, 'events', ev.eventId), {
        coordinatorIds: nextIds,
      });
    }
  }

  await batch.commit();
}

export async function deleteCoordinator(
  coordinatorId: string,
  allEvents: SymposiumEvent[]
): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  batch.delete(doc(firestore, 'coordinators', coordinatorId));

  for (const ev of allEvents) {
    if (ev.coordinatorIds.includes(coordinatorId)) {
      batch.update(doc(firestore, 'events', ev.eventId), {
        coordinatorIds: ev.coordinatorIds.filter((id) => id !== coordinatorId),
      });
    }
  }

  await batch.commit();
}

// ==================== PRIZES ====================

export function subscribePublishedPrizes(
  onData: (prizes: PrizeDistribution[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'prizes'), where('isPublished', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapPrizeDoc(d.id, d.data()));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeAllPrizes(
  onData: (prizes: PrizeDistribution[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'prizes'),
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapPrizeDoc(d.id, d.data()));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

function mapPrizeDoc(id: string, data: Record<string, unknown>): PrizeDistribution {
  return {
    prizeId: id,
    title: typeof data.title === 'string' ? data.title : undefined,
    totalPrizePool: Number(data.totalPrizePool ?? SYMPOSIUM_PRIZE_POOL),
    firstPrize: typeof data.firstPrize === 'number' ? data.firstPrize : null,
    secondPrize: typeof data.secondPrize === 'number' ? data.secondPrize : null,
    thirdPrize: typeof data.thirdPrize === 'number' ? data.thirdPrize : null,
    eventId: typeof data.eventId === 'string' ? data.eventId : null,
    isPublished: Boolean(data.isPublished),
    updatedAt: data.updatedAt ? toIsoString(data.updatedAt) : undefined,
  };
}

export async function savePrize(prize: PrizeDistribution): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'prizes', prize.prizeId),
    {
      ...prize,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deletePrize(prizeId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'prizes', prizeId));
}

// ==================== SETTINGS ====================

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

export async function saveSettings(settings: SymposiumSettings): Promise<void> {
  const firestore = requireDb();
  await setDoc(doc(firestore, 'settings', 'symposium'), settings, { merge: true });
}

// ==================== REGISTRATIONS ====================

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

  const normalizedEmail = normalizeEmail(payload.email);
  const normalizedPhone = normalizeIndianPhone(payload.phone);
  const emailHash = await sha256Hex(`${payload.eventId}:email:${normalizedEmail}`);
  const phoneHash = await sha256Hex(`${payload.eventId}:phone:${normalizedPhone}`);

  const registrationId = generateRegistrationId();
  const regRef = doc(firestore, 'registrations', registrationId);
  const emailLockRef = doc(firestore, 'registrationLocks', `${payload.eventId}_e_${emailHash}`);
  const phoneLockRef = doc(firestore, 'registrationLocks', `${payload.eventId}_p_${phoneHash}`);
  const eventRef = doc(firestore, 'events', payload.eventId);
  const settingsRef = doc(firestore, 'settings', 'symposium');

  let eventName = '';
  let eventCategory: 'Technical' | 'Non-Technical' = 'Technical';

  await runTransaction(firestore, async (tx) => {
    const [eventSnap, settingsSnap, emailLockSnap, phoneLockSnap] = await Promise.all([
      tx.get(eventRef),
      tx.get(settingsRef),
      tx.get(emailLockRef),
      tx.get(phoneLockRef),
    ]);

    if (settingsSnap.exists() && settingsSnap.data().registrationStatus === 'closed') {
      throw new Error('Symposium registrations are currently closed.');
    }

    if (!eventSnap.exists()) {
      throw new Error('The selected event was not found.');
    }

    const ev = eventSnap.data();
    eventName = ev.eventName;
    eventCategory = ev.category;

    if (ev.registrationStatus === 'closed') {
      throw new Error(`Registrations for "${ev.eventName}" are currently closed.`);
    }

    if (emailLockSnap.exists() || phoneLockSnap.exists()) {
      throw new Error(
        `Duplicate registration detected: This email or mobile number is already registered for "${ev.eventName}".`
      );
    }

    if (
      ev.participationType !== 'Both' &&
      ev.participationType !== payload.participationType
    ) {
      throw new Error(
        `"${ev.eventName}" only accepts ${ev.participationType} participation.`
      );
    }

    const cleanedMembers =
      payload.participationType === 'Team'
        ? payload.teamMembers.map((m) => ({
            name: m.name.trim(),
            department: m.department?.trim() || '',
            year: m.year?.trim() || '',
            phone: m.phone ? normalizeIndianPhone(m.phone) : '',
          }))
        : [];

    const minTeamSize = Number(ev.minTeamSize ?? (payload.participationType === 'Team' ? 2 : 1));
    const maxTeamSize = Number(ev.maxTeamSize ?? 1);
    const totalCount = payload.participationType === 'Team' ? 1 + cleanedMembers.length : 1;

    if (payload.participationType === 'Team') {
      if (minTeamSize === maxTeamSize && totalCount !== minTeamSize) {
        throw new Error(
          `"${ev.eventName}" requires exactly ${minTeamSize} members (received ${totalCount}).`
        );
      }
      if (totalCount < minTeamSize) {
        throw new Error(
          `"${ev.eventName}" requires at least ${minTeamSize} members (received ${totalCount}).`
        );
      }
      if (totalCount > maxTeamSize) {
        throw new Error(
          `Team size (${totalCount}) exceeds the maximum allowed (${maxTeamSize}) for "${ev.eventName}".`
        );
      }
    }

    const participantCount =
      payload.participationType === 'Team' ? 1 + cleanedMembers.length : 1;
    const feePerHead = Number(ev.registrationFee ?? SYMPOSIUM_FEE_PER_HEAD);
    const totalFee = participantCount * feePerHead;

    const docPayload = {
      registrationId,
      studentName: payload.studentName.trim(),
      collegeName: payload.collegeName.trim(),
      department: payload.department.trim(),
      year: payload.year.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      eventId: payload.eventId,
      eventName,
      eventCategory,
      participationType: payload.participationType,
      teamName: payload.participationType === 'Team' ? payload.teamName.trim() : '',
      teamLeader:
        payload.participationType === 'Team'
          ? {
              name: payload.teamLeaderName.trim(),
              phone: normalizeIndianPhone(payload.teamLeaderPhone),
            }
          : null,
      teamMembers: cleanedMembers,
      participantCount,
      feePerHead,
      totalFee,
      createdAt: serverTimestamp(),
      registrationStatus: 'confirmed',
    };

    tx.set(regRef, docPayload);
    tx.set(emailLockRef, {
      eventId: payload.eventId,
      registrationId,
      createdAt: serverTimestamp(),
    });
    tx.set(phoneLockRef, {
      eventId: payload.eventId,
      registrationId,
      createdAt: serverTimestamp(),
    });
  });

  const participantCount =
    payload.participationType === 'Team' ? 1 + payload.teamMembers.length : 1;
  const totalFee = participantCount * SYMPOSIUM_FEE_PER_HEAD;

  return {
    registrationId,
    studentName: payload.studentName.trim(),
    collegeName: payload.collegeName.trim(),
    department: payload.department.trim(),
    year: payload.year.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    eventId: payload.eventId,
    eventName,
    eventCategory,
    participationType: payload.participationType,
    teamName: payload.participationType === 'Team' ? payload.teamName.trim() : '',
    teamLeader:
      payload.participationType === 'Team'
        ? {
            name: payload.teamLeaderName.trim(),
            phone: normalizeIndianPhone(payload.teamLeaderPhone),
          }
        : null,
    teamMembers: payload.participationType === 'Team' ? payload.teamMembers : [],
    participantCount,
    feePerHead: SYMPOSIUM_FEE_PER_HEAD,
    totalFee,
    createdAt: new Date().toISOString(),
    registrationStatus: 'confirmed',
  };
}

export function subscribeRegistrations(
  onData: (records: RegistrationRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'registrations'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: RegistrationRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          registrationId: d.id,
          studentName: data.studentName ?? '',
          collegeName: data.collegeName ?? '',
          department: data.department ?? '',
          year: data.year ?? '',
          email: data.email ?? '',
          phone: data.phone ?? '',
          eventId: data.eventId ?? '',
          eventName: data.eventName ?? '',
          eventCategory: data.eventCategory,
          participationType: data.participationType ?? 'Individual',
          teamName: data.teamName ?? '',
          teamLeader: data.teamLeader ?? null,
          teamMembers: Array.isArray(data.teamMembers) ? data.teamMembers : [],
          participantCount: Number(data.participantCount ?? (1 + (Array.isArray(data.teamMembers) ? data.teamMembers.length : 0))),
          feePerHead: Number(data.feePerHead ?? SYMPOSIUM_FEE_PER_HEAD),
          totalFee: Number(data.totalFee ?? (1 + (Array.isArray(data.teamMembers) ? data.teamMembers.length : 0)) * SYMPOSIUM_FEE_PER_HEAD),
          createdAt: toIsoString(data.createdAt),
          registrationStatus: data.registrationStatus ?? 'confirmed',
        };
      });
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function updateRegistration(
  registrationId: string,
  updates: Partial<RegistrationRecord>
): Promise<void> {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'registrations', registrationId), updates);
}

export async function deleteRegistration(record: RegistrationRecord): Promise<void> {
  const firestore = requireDb();
  const emailHash = await sha256Hex(`${record.eventId}:email:${normalizeEmail(record.email)}`);
  const phoneHash = await sha256Hex(
    `${record.eventId}:phone:${normalizeIndianPhone(record.phone)}`
  );

  const batch = writeBatch(firestore);
  batch.delete(doc(firestore, 'registrations', record.registrationId));
  batch.delete(doc(firestore, 'registrationLocks', `${record.eventId}_e_${emailHash}`));
  batch.delete(doc(firestore, 'registrationLocks', `${record.eventId}_p_${phoneHash}`));
  await batch.commit();
}

// ==================== ADMIN ONE-CLICK INITIAL SEED ====================

export async function seedInitialSymposiumData(): Promise<{
  eventsAdded: number;
  settingsCreated: boolean;
  prizeCreated: boolean;
}> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  let eventsAdded = 0;

  for (const ev of SAMPLE_EVENTS) {
    const ref = doc(firestore, 'events', ev.eventId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      batch.set(ref, {
        ...ev,
        createdAt: serverTimestamp(),
      });
      eventsAdded++;
    }
  }

  let settingsCreated = false;
  const settingsRef = doc(firestore, 'settings', 'symposium');
  const settingsSnap = await getDoc(settingsRef);
  if (!settingsSnap.exists()) {
    batch.set(settingsRef, DEFAULT_SETTINGS);
    settingsCreated = true;
  }

  let prizeCreated = false;
  const prizeRef = doc(firestore, 'prizes', 'overall');
  const prizeSnap = await getDoc(prizeRef);
  if (!prizeSnap.exists()) {
    batch.set(prizeRef, {
      ...DEFAULT_OVERALL_PRIZE,
      updatedAt: serverTimestamp(),
    });
    prizeCreated = true;
  }

  await batch.commit();
  return { eventsAdded, settingsCreated, prizeCreated };
}
