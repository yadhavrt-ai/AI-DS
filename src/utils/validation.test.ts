import { describe, expect, it } from 'vitest';
import {
  buildRegistrationsCSV,
  generateRegistrationId,
  normalizeIndianPhone,
  sha256Hex,
  validateEmail,
  validateIndianPhone,
  validatePrizeDistribution,
  validateRegistrationInput,
} from './validation';
import type { RegistrationRecord } from '../types';

describe('AIQUBIT validation & utilities', () => {
  it('validates emails accurately', () => {
    expect(validateEmail('student@college.edu')).toBe(true);
    expect(validateEmail('bad-email')).toBe(false);
    expect(validateEmail('a@b')).toBe(false);
  });

  it('normalizes and validates Indian mobile numbers', () => {
    expect(normalizeIndianPhone('+91 98765-43210')).toBe('9876543210');
    expect(normalizeIndianPhone('09876543210')).toBe('9876543210');
    expect(validateIndianPhone('9876543210')).toBe(true);
    expect(validateIndianPhone('5876543210')).toBe(false);
    expect(validateIndianPhone('12345')).toBe(false);
  });

  it('enforces ₹50,000 exact sum for prize distribution', () => {
    expect(validatePrizeDistribution(50000, 25000, 15000, 10000).valid).toBe(true);
    expect(validatePrizeDistribution(50000, 25000, 15000, 5000).valid).toBe(false);
    expect(validatePrizeDistribution(50000, null, 15000, 10000).valid).toBe(false);
    expect(validatePrizeDistribution(50000, 50000, 0, 0).valid).toBe(false);
  });

  it('validates individual registration and rejects closed events', () => {
    const valid = validateRegistrationInput({
      studentName: 'Arjun Kumar',
      collegeName: 'MIT Chennai',
      department: 'AI & DS',
      year: '3rd Year',
      email: 'arjun@mit.edu',
      phone: '9876543210',
      eventId: 'coding-challenge',
      participationType: 'Individual',
      teamName: '',
      teamLeaderName: '',
      teamLeaderPhone: '',
      teamMembers: [],
      maxTeamSize: 1,
      allowedParticipation: 'Individual',
      eventStatus: 'open',
      symposiumStatus: 'open',
    });
    expect(Object.keys(valid)).toHaveLength(0);

    const closed = validateRegistrationInput({
      studentName: 'Arjun Kumar',
      collegeName: 'MIT Chennai',
      department: 'AI & DS',
      year: '3rd Year',
      email: 'arjun@mit.edu',
      phone: '9876543210',
      eventId: 'coding-challenge',
      participationType: 'Individual',
      teamName: '',
      teamLeaderName: '',
      teamLeaderPhone: '',
      teamMembers: [],
      maxTeamSize: 1,
      allowedParticipation: 'Individual',
      eventStatus: 'closed',
      symposiumStatus: 'open',
    });
    expect(closed.eventId).toBeDefined();
  });

  it('enforces exact team-size rules for all five official events', () => {
    const base = {
      studentName: 'Priya S',
      collegeName: 'KAHE',
      department: 'AI & DS',
      year: '2nd Year',
      email: 'priya@kahe.edu',
      phone: '9123456789',
      teamName: 'Qubits',
      teamLeaderName: 'Priya S',
      teamLeaderPhone: '9123456789',
      eventStatus: 'open' as const,
      symposiumStatus: 'open' as const,
    };

    // AI NOVATIVE: exactly 3 members
    expect(
      validateRegistrationInput({
        ...base,
        eventId: 'ai-novative',
        participationType: 'Team',
        teamMembers: [{ name: 'M2' }], // 2 total -> fail
        minTeamSize: 3,
        maxTeamSize: 3,
        allowedParticipation: 'Team',
      }).teamMembers
    ).toBeDefined();
    expect(
      Object.keys(
        validateRegistrationInput({
          ...base,
          eventId: 'ai-novative',
          participationType: 'Team',
          teamMembers: [{ name: 'M2' }, { name: 'M3' }], // 3 total -> pass
          minTeamSize: 3,
          maxTeamSize: 3,
          allowedParticipation: 'Team',
        })
      )
    ).toHaveLength(0);

    // MYSTERY MIND: 2–4 members
    expect(
      Object.keys(
        validateRegistrationInput({
          ...base,
          eventId: 'mystery-mind',
          participationType: 'Team',
          teamMembers: [{ name: 'M2' }, { name: 'M3' }, { name: 'M4' }], // 4 total -> pass
          minTeamSize: 2,
          maxTeamSize: 4,
          allowedParticipation: 'Team',
        })
      )
    ).toHaveLength(0);

    // BRAIN VOLT: 2–3 members
    expect(
      validateRegistrationInput({
        ...base,
        eventId: 'brain-volt',
        participationType: 'Team',
        teamMembers: [{ name: 'M2' }, { name: 'M3' }, { name: 'M4' }], // 4 total -> fail
        minTeamSize: 2,
        maxTeamSize: 3,
        allowedParticipation: 'Team',
      }).teamMembers
    ).toBeDefined();

    // MIND DECODE & CLIP WARS: individual only
    expect(
      validateRegistrationInput({
        ...base,
        eventId: 'clip-wars',
        participationType: 'Team',
        teamMembers: [{ name: 'M2' }],
        minTeamSize: 1,
        maxTeamSize: 1,
        allowedParticipation: 'Individual',
      }).participationType
    ).toBeDefined();
  });

  it('generates AQ26-prefixed registration IDs and deterministic lock hashes', async () => {
    const id = generateRegistrationId();
    expect(id).toMatch(/^AQ26-[A-Z0-9]{6}$/);

    const h1 = await sha256Hex('coding-challenge:email:user@test.com');
    const h2 = await sha256Hex('coding-challenge:email:user@test.com');
    const h3 = await sha256Hex('debugging:email:user@test.com');
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  it('builds properly escaped CSV output', () => {
    const sample: RegistrationRecord[] = [
      {
        registrationId: 'AQ26-AB12CD',
        studentName: 'Meera, R.',
        collegeName: 'ABC "Tech" College',
        department: 'CSE',
        year: '4th Year',
        email: 'meera@abc.edu',
        phone: '9876543210',
        eventId: 'project-expo',
        eventName: 'Project Expo',
        participationType: 'Team',
        teamName: 'Alpha',
        teamLeader: { name: 'Meera, R.', phone: '9876543210' },
        teamMembers: [{ name: 'Karthik' }],
        createdAt: '2026-12-10T10:00:00.000Z',
        registrationStatus: 'confirmed',
      },
    ];
    const csv = buildRegistrationsCSV(sample);
    expect(csv).toContain('"Meera, R."');
    expect(csv).toContain('"ABC ""Tech"" College"');
    expect(csv).toContain('AQ26-AB12CD');
    expect(csv).toContain('Total Fee (INR)');
    expect(csv).toContain(',2,400,');
  });
});
