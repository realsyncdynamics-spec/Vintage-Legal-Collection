export type ThemeId =
  | 'gentleman-1920'
  | 'victorian-1890'
  | 'metropolitan-1930'
  | 'avvocato-classico'
  | 'noir-1940'
  | 'heritage-1950';

export interface LegalTheme {
  id: ThemeId;
  order: string;
  name: string;
  era: string;
  subtitle: string;
  description: string;
  idealFor: string;
  mode: 'dark' | 'light';
  frameCharacter: 'art-deco' | 'victorian' | 'stepped-deco' | 'classical' | 'noir-minimal' | 'mid-century';
  heroImage: string;
  heroAlt: string;
  swatches: [string, string, string, string];
}

export interface PracticeArea {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  scopeItems: string[];
  typicalMandatesNote: string;
}

export interface LawyerProfile {
  id: string;
  initials: string;
  name: string;
  role: string;
  admission: string;
  focusAreas: string[];
  languages: string[];
  qualificationNote: string;
  officeLocation: string;
}

export interface MandateSubmission {
  id: string;
  referenceCode: string;
  createdAt: string;
  practiceArea: string;
  urgency: 'Regulär' | 'Fristgebunden' | 'Eilig';
  clientType: 'Privatperson' | 'Unternehmen / Organ';
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  opposingParty: string;
  summary: string;
  themeId: ThemeId;
}

export interface AppointmentBooking {
  id: string;
  bookingCode: string;
  createdAt: string;
  dateLabel: string;
  dateIso: string;
  timeSlot: string;
  consultationType: 'Persönlich in der Kanzlei' | 'Videokonferenz' | 'Telefonische Erstberatung';
  practiceArea: string;
  fullName: string;
  email: string;
  phone: string;
  note: string;
}

export interface UploadedDocumentRecord {
  id: string;
  transferCode: string;
  uploadedAt: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  category: string;
  referenceNote: string;
  sha256: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface PhoneIntakeLog {
  id: string;
  createdAt: string;
  callerName: string;
  callerPhone: string;
  callerMessage: string;
  spokenReply: string;
  practiceArea: string;
  urgency: 'Regulär' | 'Fristgebunden' | 'Eilig';
  summary: string;
  nextAction: string;
}

export type ActiveServiceTab = 'mandat' | 'termin' | 'dokumente';
export type LegalModalType = 'impressum' | 'datenschutz' | null;
