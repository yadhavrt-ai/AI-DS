export type EventCategory = 'Technical' | 'Non-Technical';
export type ParticipationOption = 'Individual' | 'Team' | 'Both';
export type SelectedParticipationType = 'Individual' | 'Team';
export type RegistrationOpenStatus = 'open' | 'closed';
export type RegistrationRecordStatus = 'confirmed' | 'cancelled';
export type UserRole = 'admin' | 'staff' | 'user';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface SymposiumEvent {
  eventId: string;
  eventName: string;
  category: EventCategory;
  description: string;
  participationType: ParticipationOption;
  minTeamSize?: number;
  maxTeamSize: number;
  teamRuleLabel?: string;
  registrationFee: number;
  coordinatorIds: string[];
  registrationStatus: RegistrationOpenStatus;
  iconKey?: 'clip' | 'ai' | 'mystery' | 'mind' | 'volt';
  createdAt: string;
}

export interface Coordinator {
  coordinatorId: string;
  name: string;
  department: string;
  phone: string;
  email: string;
  assignedEvents: string[];
}

export interface TeamLeader {
  name: string;
  phone: string;
}

export interface TeamMember {
  name: string;
  department?: string;
  year?: string;
  phone?: string;
}

export interface RegistrationRecord {
  registrationId: string;
  studentName: string;
  collegeName: string;
  department: string;
  year: string;
  email: string;
  phone: string;
  eventId: string;
  eventName: string;
  eventCategory?: EventCategory;
  participationType: SelectedParticipationType;
  teamName: string;
  teamLeader: TeamLeader | null;
  teamMembers: TeamMember[];
  participantCount?: number;
  feePerHead?: number;
  totalFee?: number;
  createdAt: string;
  registrationStatus: RegistrationRecordStatus;
}

export interface PrizeDistribution {
  prizeId: string;
  title?: string;
  totalPrizePool: number;
  firstPrize: number | null;
  secondPrize: number | null;
  thirdPrize: number | null;
  eventId: string | null; // null / 'overall' for main ₹50,000 symposium pool
  isPublished: boolean;
  updatedAt?: string;
}

export interface SymposiumSettings {
  symposiumName: string;
  collegeName: string;
  eventDate: string; // ISO datetime string
  venue: string;
  registrationDeadline: string;
  contactEmail: string;
  contactPhone: string;
  registrationStatus: RegistrationOpenStatus;
}
