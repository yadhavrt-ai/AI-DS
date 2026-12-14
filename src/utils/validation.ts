import type { RegistrationRecord, SelectedParticipationType, TeamMember } from '../types';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export const OFFICIAL_EVENT_LIMITS: Record<
  string,
  { min: number; max: number; participation: 'Individual' | 'Team'; name: string }
> = {
  'ai-novative': { min: 3, max: 3, participation: 'Team', name: 'AI NOVATIVE' },
  'mystery-mind': { min: 2, max: 4, participation: 'Team', name: 'MYSTERY MIND' },
  'mind-decode': { min: 1, max: 1, participation: 'Individual', name: 'MIND DECODE' },
  'brain-volt': { min: 2, max: 3, participation: 'Team', name: 'BRAIN VOLT' },
  'clip-wars': { min: 1, max: 1, participation: 'Individual', name: 'CLIP WARS' },
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 120 && EMAIL_REGEX.test(trimmed);
}

export function validateIndianPhone(phone: string): boolean {
  const normalized = normalizeIndianPhone(phone);
  return INDIAN_PHONE_REGEX.test(normalized);
}

export function makeRegistrationDocId(uid: string, eventId: string): string {
  return `${uid}_${eventId}`;
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Admin Configurable';
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function validatePrizeDistribution(
  totalPool: number,
  firstPrize: number | null,
  secondPrize: number | null,
  thirdPrize: number | null
): { valid: boolean; error?: string } {
  if (!Number.isFinite(totalPool) || totalPool <= 0) {
    return { valid: false, error: 'Total prize pool must be a positive amount.' };
  }
  if (
    firstPrize === null ||
    secondPrize === null ||
    thirdPrize === null ||
    !Number.isFinite(firstPrize) ||
    !Number.isFinite(secondPrize) ||
    !Number.isFinite(thirdPrize)
  ) {
    return {
      valid: false,
      error: 'Please enter valid numeric amounts for 1st, 2nd, and 3rd prizes.',
    };
  }
  if (firstPrize <= 0 || secondPrize <= 0 || thirdPrize <= 0) {
    return { valid: false, error: 'All individual prize amounts must be greater than ₹0.' };
  }
  const sum = firstPrize + secondPrize + thirdPrize;
  if (sum !== totalPool) {
    return {
      valid: false,
      error: `Combined prizes (₹${sum.toLocaleString('en-IN')}) must exactly equal ₹${totalPool.toLocaleString('en-IN')}.`,
    };
  }
  return { valid: true };
}

export interface RegistrationValidationInput {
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
  minTeamSize?: number;
  maxTeamSize: number;
  allowedParticipation: 'Individual' | 'Team' | 'Both';
  eventStatus: 'open' | 'closed';
  symposiumStatus?: 'open' | 'closed';
}

export function validateRegistrationInput(
  input: RegistrationValidationInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (input.symposiumStatus === 'closed') {
    errors.form = 'Symposium registrations are currently closed.';
    return errors;
  }
  if (input.eventStatus === 'closed') {
    errors.eventId = 'Registrations for this event are currently closed.';
  }

  const trimmedName = input.studentName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.studentName = 'Please enter your full name (2–100 characters).';
  }

  const trimmedCollege = input.collegeName.trim();
  if (trimmedCollege.length < 2 || trimmedCollege.length > 150) {
    errors.collegeName = 'Please enter your college or institution name (2–150 characters).';
  }

  const trimmedDept = input.department.trim();
  if (trimmedDept.length < 1 || trimmedDept.length > 80) {
    errors.department = 'Please enter your department (1–80 characters).';
  }

  const trimmedYear = input.year.trim();
  if (trimmedYear.length < 1 || trimmedYear.length > 30) {
    errors.year = 'Please select your academic year.';
  }

  if (!validateEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!validateIndianPhone(input.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
  }
  if (!input.eventId.trim()) {
    errors.eventId = 'Please select an event.';
  }

  const officialRule = OFFICIAL_EVENT_LIMITS[input.eventId];
  const minSize = officialRule?.min ?? input.minTeamSize ?? (input.allowedParticipation === 'Team' ? 2 : 1);
  const maxSize = officialRule?.max ?? input.maxTeamSize;
  const allowedParticipation: string =
    officialRule?.participation ?? input.allowedParticipation;

  if (
    allowedParticipation !== 'Both' &&
    input.participationType !== allowedParticipation
  ) {
    errors.participationType = `This event only allows ${allowedParticipation} participation.`;
  }

  if (input.participationType === 'Team') {
    const trimmedTeam = input.teamName.trim();
    if (trimmedTeam.length < 2 || trimmedTeam.length > 80) {
      errors.teamName = 'Please enter a team name (2–80 characters).';
    }
    const trimmedLeader = input.teamLeaderName.trim();
    if (trimmedLeader.length < 2 || trimmedLeader.length > 100) {
      errors.teamLeaderName = 'Please enter the team leader name (2–100 characters).';
    }
    if (!validateIndianPhone(input.teamLeaderPhone)) {
      errors.teamLeaderPhone =
        'Enter a valid 10-digit Indian mobile number for team leader.';
    }

    const totalCount = 1 + input.teamMembers.length;
    if (minSize === maxSize && totalCount !== minSize) {
      errors.teamMembers = `This event requires exactly ${minSize} team members (currently ${totalCount}).`;
    } else if (totalCount < minSize) {
      errors.teamMembers = `This event requires at least ${minSize} team members (currently ${totalCount}).`;
    } else if (totalCount > maxSize) {
      errors.teamMembers = `Total team size (${totalCount}) exceeds the maximum limit of ${maxSize}.`;
    }

    input.teamMembers.forEach((member, idx) => {
      const mName = member.name.trim();
      if (mName.length < 2 || mName.length > 100) {
        errors[`teamMember_${idx}_name`] = `Member ${idx + 2} full name is required (2–100 chars).`;
      }
      if (!validateIndianPhone(member.phone || '')) {
        errors[`teamMember_${idx}_phone`] = `Member ${idx + 2} valid 10-digit mobile number is required.`;
      }
    });
  }

  return errors;
}

export function escapeCSVField(value: string | number | undefined | null): string {
  let str = String(value ?? '');
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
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

export function buildRegistrationsCSV(records: RegistrationRecord[]): string {
  const headers = [
    'Registration ID',
    'Student Name',
    'College Name',
    'Department',
    'Academic Year',
    'Email',
    'Phone Number',
    'Event Name',
    'Participation Type',
    'Participants Count',
    'Calculated Fee (INR)',
    'Team Name',
    'Team Leader',
    'Team Leader Phone',
    'All Members',
    'Status',
    'Registration Date',
  ];

  const rows = records.map((rec) => {
    const membersList =
      rec.members && rec.members.length > 0
        ? rec.members
        : rec.teamLeader
          ? [{ name: rec.teamLeader.name, phone: rec.teamLeader.phone }, ...rec.teamMembers]
          : [{ name: rec.studentName, phone: rec.phone }];

    const count = membersList.length;
    const fee = count * 200;
    const membersSummary = membersList.map((m) => `${m.name} (${m.phone})`).join('; ');

    return [
      rec.registrationId,
      rec.studentName,
      rec.collegeName,
      rec.department,
      rec.year,
      rec.email,
      rec.phone,
      rec.eventName,
      rec.participationType,
      count,
      fee,
      rec.teamName || '-',
      rec.teamLeader?.name || rec.studentName,
      rec.teamLeader?.phone || rec.phone,
      membersSummary,
      rec.registrationStatus,
      rec.createdAt ? new Date(rec.createdAt).toLocaleString('en-IN') : '-',
    ]
      .map(escapeCSVField)
      .join(',');
  });

  return [headers.map(escapeCSVField).join(','), ...rows].join('\r\n');
}

export function downloadCSV(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
