import type { RegistrationRecord, SelectedParticipationType, TeamMember } from '../types';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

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
  return EMAIL_REGEX.test(email.trim());
}

export function validateIndianPhone(phone: string): boolean {
  const normalized = normalizeIndianPhone(phone);
  return INDIAN_PHONE_REGEX.test(normalized);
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
    return { valid: false, error: 'Please enter valid numeric amounts for 1st, 2nd, and 3rd prizes.' };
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
  if (!input.studentName.trim() || input.studentName.trim().length < 2) {
    errors.studentName = 'Please enter your full name (at least 2 characters).';
  }
  if (!input.collegeName.trim() || input.collegeName.trim().length < 2) {
    errors.collegeName = 'Please enter your college or institution name.';
  }
  if (!input.department.trim()) {
    errors.department = 'Please enter your department.';
  }
  if (!input.year.trim()) {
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
  if (
    input.allowedParticipation !== 'Both' &&
    input.participationType !== input.allowedParticipation
  ) {
    errors.participationType = `This event only allows ${input.allowedParticipation} participation.`;
  }

  if (input.participationType === 'Team') {
    if (!input.teamName.trim() || input.teamName.trim().length < 2) {
      errors.teamName = 'Please enter a team name (at least 2 characters).';
    }
    if (!input.teamLeaderName.trim() || input.teamLeaderName.trim().length < 2) {
      errors.teamLeaderName = 'Please enter the team leader name.';
    }
    if (!validateIndianPhone(input.teamLeaderPhone)) {
      errors.teamLeaderPhone = 'Enter a valid 10-digit Indian mobile number for team leader.';
    }
    const minSize = input.minTeamSize ?? 2;
    const totalCount = 1 + input.teamMembers.length;
    if (minSize === input.maxTeamSize && totalCount !== minSize) {
      errors.teamMembers = `This event requires exactly ${minSize} team members (currently ${totalCount}).`;
    } else if (totalCount < minSize) {
      errors.teamMembers = `This event requires at least ${minSize} team members (currently ${totalCount}).`;
    } else if (totalCount > input.maxTeamSize) {
      errors.teamMembers = `Total team size (${totalCount}) exceeds the maximum limit of ${input.maxTeamSize}.`;
    }
    input.teamMembers.forEach((member, idx) => {
      if (!member.name.trim()) {
        errors[`teamMember_${idx}_name`] = `Member ${idx + 2} name is required.`;
      }
      if (member.phone && member.phone.trim() && !validateIndianPhone(member.phone)) {
        errors[`teamMember_${idx}_phone`] = `Member ${idx + 2} mobile number must be valid.`;
      }
    });
  }

  return errors;
}

export function generateRegistrationId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const array = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
    for (let i = 0; i < 6; i++) {
      suffix += chars[array[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `AQ26-${suffix}`;
}

export async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash only if WebCrypto is unavailable in test runner
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function escapeCSVField(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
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
    'Total Fee (INR)',
    'Team Name',
    'Team Leader',
    'Team Leader Phone',
    'Team Members',
    'Status',
    'Registration Date',
  ];

  const rows = records.map((rec) => {
    const membersSummary =
      rec.teamMembers && rec.teamMembers.length > 0
        ? rec.teamMembers.map((m) => m.name).join('; ')
        : '';
    const count =
      rec.participantCount ??
      1 + (Array.isArray(rec.teamMembers) ? rec.teamMembers.length : 0);
    const fee = rec.totalFee ?? count * (rec.feePerHead ?? 200);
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
      rec.teamLeader?.name || '-',
      rec.teamLeader?.phone || '-',
      membersSummary || '-',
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
