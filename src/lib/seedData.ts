import type { PrizeDistribution, SymposiumEvent, SymposiumSettings } from '../types';

export const SYMPOSIUM_FEE_PER_HEAD = 200;
export const SYMPOSIUM_PRIZE_POOL = 50000;
export const SYMPOSIUM_SUPPORT_EMAIL = 'techfest2k27@gmail.com';
export const SYMPOSIUM_EVENT_DATE_LABEL = '12 February 2027';

export const FACULTY_COORDINATORS = [
  {
    name: 'Ms. T. S. Sanmathi',
    designation: 'Assistant Professor (AP / AI & DS)',
    role: 'Faculty Coordinator',
    email: SYMPOSIUM_SUPPORT_EMAIL,
  },
  {
    name: 'Mrs. N. Nagalakshmi',
    designation: 'Assistant Professor (AP / AI & DS)',
    role: 'Faculty Coordinator',
    email: SYMPOSIUM_SUPPORT_EMAIL,
  },
];

export const CORE_CREW = [
  {
    name: 'Anusri A.',
    role: 'Core Crew',
    department: 'Organising Committee',
    email: SYMPOSIUM_SUPPORT_EMAIL,
  },
  {
    name: 'Mohammed Mydeen K.',
    role: 'Core Crew',
    department: 'Organising Committee',
    email: SYMPOSIUM_SUPPORT_EMAIL,
  },
];

export const EVENT_LEADERS = [
  {
    name: 'Harish S.',
    role: 'Event Leader',
    phone: '8056220726',
    email: SYMPOSIUM_SUPPORT_EMAIL,
  },
  {
    name: 'Thilagan T.',
    role: 'Event Leader',
    phone: '9843730886',
    email: SYMPOSIUM_SUPPORT_EMAIL,
  },
];

export const SAMPLE_EVENTS: Omit<SymposiumEvent, 'createdAt'>[] = [
  {
    eventId: 'ai-novative',
    eventName: 'AI NOVATIVE',
    category: 'Technical',
    description: 'Artificial Intelligence and innovation event.',
    participationType: 'Team',
    minTeamSize: 3,
    maxTeamSize: 3,
    teamRuleLabel: 'Exactly 3 members',
    registrationFee: SYMPOSIUM_FEE_PER_HEAD,
    coordinatorIds: [],
    registrationStatus: 'open',
    iconKey: 'ai',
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
    registrationFee: SYMPOSIUM_FEE_PER_HEAD,
    coordinatorIds: [],
    registrationStatus: 'open',
    iconKey: 'mystery',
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
    registrationFee: SYMPOSIUM_FEE_PER_HEAD,
    coordinatorIds: [],
    registrationStatus: 'open',
    iconKey: 'mind',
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
    registrationFee: SYMPOSIUM_FEE_PER_HEAD,
    coordinatorIds: [],
    registrationStatus: 'open',
    iconKey: 'volt',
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
    registrationFee: SYMPOSIUM_FEE_PER_HEAD,
    coordinatorIds: [],
    registrationStatus: 'open',
    iconKey: 'clip',
  },
];

export const DEFAULT_EVENTS_WITH_TIMESTAMPS: SymposiumEvent[] = SAMPLE_EVENTS.map((ev) => ({
  ...ev,
  createdAt: '2026-12-10T00:00:00.000Z',
}));

// NOTE: Never invent individual prize amounts. Total pool is ₹50,000;
// 1st, 2nd, and 3rd amounts remain null until explicitly configured by Admin.
export const DEFAULT_OVERALL_PRIZE: PrizeDistribution = {
  prizeId: 'overall',
  title: 'AIQUBIT 2027 Total Prize Pool',
  totalPrizePool: SYMPOSIUM_PRIZE_POOL,
  firstPrize: null,
  secondPrize: null,
  thirdPrize: null,
  eventId: null,
  isPublished: true,
};

export const DEFAULT_SETTINGS: SymposiumSettings = {
  symposiumName: 'AIQUBIT',
  collegeName: 'Department of Artificial Intelligence & Data Science',
  eventDate: '2027-02-12T09:00:00+05:30',
  venue: 'Main Auditorium & Innovation Block',
  registrationDeadline: '2027-02-10T23:59:59+05:30',
  contactEmail: SYMPOSIUM_SUPPORT_EMAIL,
  contactPhone: '8056220726',
  registrationStatus: 'open',
};
