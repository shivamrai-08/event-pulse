export type EventScale = 'Small' | 'Medium' | 'Large';

export type EventStatus = 'Upcoming' | 'Live Now' | 'Completed';

export type AppView = 'organizer' | 'participant' | 'stage' | 'verify';

export type InterestTag =
  | 'AI'
  | 'Web Dev'
  | 'Design'
  | 'Startups'
  | 'Cloud'
  | 'Security'
  | 'Product';

export type RegistrationStatus = 'Registered' | 'Checked-In' | 'Waitlisted';

export interface EventFeatures {
  rsvp: boolean;
  schedule: boolean;
  qna: boolean;
  instantCert: boolean;
  qrCheckIn: boolean;
  smartConnect: boolean;
  livePolls: boolean;
  multiTrack: boolean;
  autoWaitlist: boolean;
  broadcastAlerts: boolean;
  stageMode: boolean;
}

export interface ScheduleSession {
  id: string;
  title: string;
  speaker: string;
  speakerRole: string;
  startTime: string;
  endTime: string;
  track: string;
  description: string;
  isLive?: boolean;
}

export interface Attendee {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  checkedIn: boolean;
  registrationStatus: RegistrationStatus;
  checkedInAt?: string;
  interests: InterestTag[];
  ticketCode: string;
  certificateId?: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface LivePoll {
  id: string;
  question: string;
  options: PollOption[];
  isActive: boolean;
  createdAt: string;
}

export interface QnaQuestion {
  id: string;
  authorName: string;
  authorRole?: string;
  text: string;
  upvotes: number;
  answered: boolean;
  track?: string;
  createdAt: string;
}

export interface BroadcastMessage {
  id: string;
  message: string;
  priority: 'info' | 'urgent';
  createdAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  tagline: string;
  date: string;
  location: string;
  capacity: number;
  scale: EventScale;
  status: EventStatus;
  features: EventFeatures;
  tracks: string[];
  schedule: ScheduleSession[];
  attendees: Attendee[];
  polls: LivePoll[];
  questions: QnaQuestion[];
  broadcasts: BroadcastMessage[];
}

export interface EventPulseState {
  events: EventItem[];
  activeEventId: string;
  lastSyncedAt: string;
}
