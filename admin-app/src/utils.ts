import type { DuplicateIssue, EventControl, RegistrationRecord } from './types';

export const FEE_PER_HEAD = 200;

export const OFFICIAL_EVENTS: EventControl[] = [
  {
    eventId: 'ai-novative',
    eventName: 'AI NOVATIVE',
    category: 'Technical',
    description: 'Artificial Intelligence and innovation event.',
    participationType: 'Team',
    minTeamSize: 3,
    maxTeamSize: 3,
    teamRuleLabel: 'Exactly 3 members',
    registrationStatus: 'open',
  },
  {
    eventId: 'mystery-mind',
    eventName: 'MYSTERY MIND',
    category: 'Technical',
    description: 'Analytical mystery-solving and problem-solving challenge.',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    teamRuleLabel: '2–4 members',
    registrationStatus: 'open',
  },
  {
    eventId: 'mind-decode',
    eventName: 'MIND DECODE',
    category: 'Technical',
    description: 'Technical quiz and logical thinking competition.',
    participationType: 'Individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    teamRuleLabel: 'Individual participation only',
    registrationStatus: 'open',
  },
  {
    eventId: 'brain-volt',
    eventName: 'BRAIN VOLT',
    category: 'Technical',
    description: 'Technical and innovative challenge.',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 3,
    teamRuleLabel: '2–3 members',
    registrationStatus: 'open',
  },
  {
    eventId: 'clip-wars',
    eventName: 'CLIP WARS',
    category: 'Non-Technical',
    description: 'Creative video editing competition.',
    participationType: 'Individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    teamRuleLabel: 'Individual participation only',
    registrationStatus: 'open',
  },
];

export function getEventDisplayName(eventId: string): string {
  return OFFICIAL_EVENTS.find((e) => e.eventId === eventId)?.eventName ?? eventId;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

/**
 * Always calculate headcount and fee dynamically from members array.
 * Never trust any stored fee/total field from Firestore.
 */
export function getMemberCount(rec: RegistrationRecord): number {
  return Math.max(1, rec.members.length);
}

export function calculateRegistrationFee(rec: RegistrationRecord): number {
  if (rec.status === 'cancelled') return 0;
  return getMemberCount(rec) * FEE_PER_HEAD;
}

/**
 * Detect duplicate phone numbers or emails appearing across multiple registrations/teams.
 */
export function detectDuplicates(records: RegistrationRecord[]): {
  issues: DuplicateIssue[];
  flaggedRegistrationIds: Set<string>;
} {
  const map = new Map<string, DuplicateIssue>();

  const addHit = (
    kind: 'Phone' | 'Email',
    rawValue: string,
    rec: RegistrationRecord,
    role: string
  ) => {
    const cleaned =
      kind === 'Phone' ? normalizePhone(rawValue) : rawValue.trim().toLowerCase();
    if (!cleaned || (kind === 'Phone' && cleaned.length < 10)) return;
    const key = `${kind.toLowerCase()}:${cleaned}`;
    const existing = map.get(key);
    const entry = {
      registrationId: rec.registrationId,
      eventName: rec.eventName,
      teamName: rec.teamName || 'Individual',
      studentName: rec.name,
      college: rec.college,
      role,
    };
    if (!existing) {
      map.set(key, { key, kind, value: cleaned, occurrences: [entry] });
    } else {
      // Avoid duplicate entry for the exact same registration document (e.g. leader phone == primary phone)
      const alreadyInSameReg = existing.occurrences.some(
        (o) => o.registrationId === rec.registrationId
      );
      if (!alreadyInSameReg) {
        existing.occurrences.push(entry);
      }
    }
  };

  for (const rec of records) {
    if (rec.status === 'cancelled') continue;
    addHit('Email', rec.email, rec, 'Primary Email');
    addHit('Phone', rec.phone, rec, 'Primary Phone');
    rec.members.forEach((m, idx) => {
      if (m.phone) {
        addHit('Phone', m.phone, rec, idx === 0 ? 'Leader' : `Member #${idx + 1}`);
      }
    });
  }

  const issues = Array.from(map.values())
    .filter((item) => item.occurrences.length > 1)
    .sort((a, b) => b.occurrences.length - a.occurrences.length);

  const flaggedRegistrationIds = new Set<string>();
  for (const issue of issues) {
    for (const occ of issue.occurrences) {
      flaggedRegistrationIds.add(occ.registrationId);
    }
  }

  return { issues, flaggedRegistrationIds };
}

function escapeCSVField(value: string | number | null | undefined): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (
    str.includes(',') ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r')
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRegistrationsCSV(
  records: RegistrationRecord[],
  filenamePrefix = 'techfest-2027-registrations'
): void {
  const headers = [
    'Registration ID',
    'Student Name',
    'College Name',
    'Department',
    'Year',
    'Email',
    'Phone',
    'Event',
    'Participation Type',
    'Team Name',
    'Members Count',
    'Calculated Fee (Rs.200 x Members)',
    'All Members (Name & Phone)',
    'Status',
    'Created At',
  ];

  const rows = records.map((rec) => {
    const count = getMemberCount(rec);
    const fee = rec.status === 'cancelled' ? 0 : count * FEE_PER_HEAD;
    const membersSummary = rec.members
      .map((m) => `${m.name} (${m.phone}${m.department ? `, ${m.department}` : ''})`)
      .join('; ');

    return [
      rec.registrationId,
      rec.name,
      rec.college,
      rec.department,
      rec.year,
      rec.email,
      rec.phone,
      rec.eventName,
      rec.participationType,
      rec.teamName || '-',
      count,
      fee,
      membersSummary,
      rec.status,
      rec.createdAt ? new Date(rec.createdAt).toLocaleString('en-IN') : '-',
    ]
      .map(escapeCSVField)
      .join(',');
  });

  // Prepend UTF-8 BOM so Microsoft Excel reads INR symbols and Unicode cleanly
  const csv = '\uFEFF' + [headers.map(escapeCSVField).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
