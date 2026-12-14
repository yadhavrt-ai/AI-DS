export interface TeamMember {
  name: string;
  phone: string;
  department?: string;
  year?: string;
}

export interface RegistrationRecord {
  registrationId: string;
  uid: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year: string;
  event: string;
  eventName: string;
  participationType: 'Individual' | 'Team';
  teamName: string;
  members: TeamMember[];
  createdAt: string;
  status: 'confirmed' | 'cancelled';
}

export interface DuplicateIssue {
  key: string; // e.g. "phone:9876543210" or "email:a@b.com"
  kind: 'Phone' | 'Email';
  value: string;
  occurrences: Array<{
    registrationId: string;
    eventName: string;
    teamName: string;
    studentName: string;
    college: string;
    role: string;
  }>;
}

export interface SignedInParticipant {
  uid: string;
  name: string;
  email: string;
  lastLoginAt: string;
}

export interface EventControl {
  eventId: string;
  eventName: string;
  category: 'Technical' | 'Non-Technical';
  description: string;
  participationType: 'Individual' | 'Team';
  minTeamSize: number;
  maxTeamSize: number;
  teamRuleLabel: string;
  registrationStatus: 'open' | 'closed';
}
