import type { LawyerProfile, PracticeArea } from '../types';

export const FIRM_PROFILE = {
  name: 'von Berg & Partner',
  legalForm: 'Rechtsanwälte PartG mbB (Musterkanzlei)',
  motto: 'Recht. Haltung. Vertrauen.',
  city: 'München · Frankfurt am Main',
  addressLine1: 'Brienner Straße 14 (Musteranschrift)',
  addressLine2: '80333 München',
  phone: '+49 (0) 89 000 000 – 0',
  email: 'sekretariat@kanzlei-muster.de',
  officeHours: 'Montag bis Freitag, 08:30 – 18:30 Uhr · Termine nach Vereinbarung',
  templateDisclosure:
    'Vorlagenansicht der Vintage Legal Collection: Alle Kanzlei- und Personenangaben dienen der sachlichen Strukturdarstellung ohne erfundene Referenzen, Auszeichnungen oder Erfolgsquoten.',
};

export const PRACTICE_AREAS: PracticeArea[] = [
  {
    id: 'handels-gesellschaftsrecht',
    number: '01',
    title: 'Handels- & Gesellschaftsrecht',
    subtitle: 'Strukturierung, Beteiligungen & Organhaftung',
    summary:
      'Begleitung von Unternehmen, Gesellschaftern und Geschäftsleitern in gesellschaftsrechtlichen Grundsatzfragen — von der Gründung über Umstrukturierungen bis zur Beilegung von Gesellschafterstreitigkeiten.',
    scopeItems: [
      'Entwurf und Prüfung von Gesellschaftsverträgen und Satzungen',
      'Begleitung von Anteilskäufen, Beteiligungen und Umwandlungen',
      'Beratung zu Geschäftsleiterpflichten und Corporate Governance',
      'Außergerichtliche und gerichtliche Vertretung bei Gesellschafterkonflikten',
    ],
    typicalMandatesNote:
      'Mandatsannahme nach individueller Interessenkollisionsprüfung gemäß § 43a Abs. 4 BRAO.',
  },
  {
    id: 'wirtschafts-vertragsrecht',
    number: '02',
    title: 'Wirtschafts- & Vertragsrecht',
    subtitle: 'Vertragsgestaltung, Vertrieb & Prozessführung',
    summary:
      'Präzise Ausarbeitung, Verhandlung und Durchsetzung komplexer Wirtschaftsverträge mit klarer Risikoverteilung und strategischer Konfliktvermeidung.',
    scopeItems: [
      'Gestaltung nationaler und grenzüberschreitender Liefer- und Dienstleistungsverträge',
      'Allgemeine Geschäftsbedingungen sowie Geheimhaltungs- und Kooperationsvereinbarungen',
      'Durchsetzung und Abwehr vertraglicher Ansprüche vor Zivil- und Handelskammern',
      'Laufende wirtschaftsrechtliche Begleitung mittelständischer Unternehmen',
    ],
    typicalMandatesNote:
      'Transparente Vergütungsstruktur auf Basis des RVG oder individueller Honorarvereinbarung.',
  },
  {
    id: 'arbeitsrecht',
    number: '03',
    title: 'Arbeitsrecht',
    subtitle: 'Dienstverträge, Führungskräfte & Trennungsprozesse',
    summary:
      'Diskrete Beratung für Arbeitgeber, Vorstände, Geschäftsführer und leitende Angestellte in allen Phasen des Dienst- und Arbeitsverhältnisses.',
    scopeItems: [
      'Gestaltung und Prüfung von Vorstands-, Geschäftsführer- und Arbeitsverträgen',
      'Begleitung von Aufhebungsvereinbarungen und Kündigungsschutzverfahren',
      'Betriebsverfassungsrechtliche Fragestellungen und Restrukturierungen',
      'Wettbewerbsverbote, Vergütungsmodelle und Compliance-Richtlinien',
    ],
    typicalMandatesNote:
      'Bei Kündigungen gelten strenge gesetzliche Fristen (insbesondere § 4 KSchG).',
  },
  {
    id: 'immobilien-baurecht',
    number: '04',
    title: 'Immobilien- & Baurecht',
    subtitle: 'Transaktionen, Gewerberaummiete & Projektbegleitung',
    summary:
      'Rechtssichere Begleitung bei Erwerb, Entwicklung, Vermietung und Verwaltung privater wie gewerblicher Immobilienbestände.',
    scopeItems: [
      'Rechtliche Prüfung im Rahmen von Immobilienankäufen und -verkäufen',
      'Gewerbliche Miet- und Pachtverträge sowie Nachtragsgestaltungen',
      'Privates Baurecht, Werkvertragsrecht und Mängelgewährleistung',
      'Wohnungseigentums- und Grundstücksrecht',
    ],
    typicalMandatesNote:
      'Enge Abstimmung mit Notariaten, Steuerberatern und Sachverständigen bei Bedarf.',
  },
  {
    id: 'erbrecht-vermoegensnachfolge',
    number: '05',
    title: 'Erbrecht & Vermögensnachfolge',
    subtitle: 'Unternehmensnachfolge, Testamente & Stiftungen',
    summary:
      'Weitsichtige Gestaltung der privaten und unternehmerischen Nachfolge zur nachhaltigen Sicherung von Familienvermögen und Handlungsfähigkeit.',
    scopeItems: [
      'Testaments- und Erbvertragsgestaltung sowie vorweggenommene Erbfolge',
      'Strukturierung von Unternehmensnachfolgen und Familienpools',
      'Pflichtteilsrecht, Erbauseinandersetzungen und Testamentsvollstreckung',
      'Vorsorgevollmachten und Generalvollmachten für Unternehmer',
    ],
    typicalMandatesNote:
      'Strenge Vertraulichkeit und generationenübergreifende Abstimmung.',
  },
  {
    id: 'wirtschaftsstrafrecht',
    number: '06',
    title: 'Steuer- & Wirtschaftsstrafrecht',
    subtitle: 'Präventivberatung, Verteidigung & Compliance',
    summary:
      'Sachliche, verschwiegene Verteidigung und präventive Risikoanalyse für Unternehmensverantwortliche und Privatpersonen in sensiblen Ermittlungslagen.',
    scopeItems: [
      'Individualverteidigung in wirtschafts- und steuerstrafrechtlichen Ermittlungsverfahren',
      'Begleitung bei Durchsuchungen, Auskunftsersuchen und behördlichen Prüfungen',
      'Präventive Compliance-Prüfungen und interne Sachverhaltsaufklärung',
      'Koordination mit steuerlichen Beratern bei Selbstanzeigen und Nacherklärungen',
    ],
    typicalMandatesNote:
      'Direkte Erstaufnahme bei zeitkritischen Maßnahmen oder behördlichen Fristen.',
  },
];

export const LAWYER_PROFILES: LawyerProfile[] = [
  {
    id: 'von-berg',
    initials: 'vB',
    name: 'Dr. jur. Henrik von Berg',
    role: 'Rechtsanwalt · Partner (Musterprofil)',
    admission: 'Zugelassen als Rechtsanwalt in der Bundesrepublik Deutschland (BRAO)',
    focusAreas: ['Handels- & Gesellschaftsrecht', 'Unternehmensnachfolge'],
    languages: ['Deutsch', 'Englisch'],
    qualificationNote:
      'Individuelle Angaben zu Rechtsanwaltskammer, Fachanwaltstiteln (FAO) und beruflichem Werdegang werden kanzleispezifisch hinterlegt.',
    officeLocation: 'Standort München',
  },
  {
    id: 'lindner',
    initials: 'CL',
    name: 'Clara Lindner',
    role: 'Rechtsanwältin · Partnerin (Musterprofil)',
    admission: 'Zugelassen als Rechtsanwältin in der Bundesrepublik Deutschland (BRAO)',
    focusAreas: ['Wirtschafts- & Vertragsrecht', 'Arbeitsrecht'],
    languages: ['Deutsch', 'Englisch', 'Französisch'],
    qualificationNote:
      'Individuelle Angaben zu Rechtsanwaltskammer, Fachanwaltszulassungen und Publikationen werden kanzleispezifisch hinterlegt.',
    officeLocation: 'Standort Frankfurt am Main',
  },
  {
    id: 'kern',
    initials: 'MK',
    name: 'Maximilian Kern',
    role: 'Rechtsanwalt (Musterprofil)',
    admission: 'Zugelassen als Rechtsanwalt in der Bundesrepublik Deutschland (BRAO)',
    focusAreas: ['Immobilien- & Baurecht', 'Steuer- & Wirtschaftsstrafrecht'],
    languages: ['Deutsch', 'Englisch', 'Italienisch'],
    qualificationNote:
      'Individuelle Angaben zu Rechtsanwaltskammer, Zusatzqualifikationen und Mitgliedschaften werden kanzleispezifisch hinterlegt.',
    officeLocation: 'Standort München',
  },
];

export const DOCUMENT_CATEGORIES = [
  'Vertrag / Entwurf',
  'Behördliches oder gerichtliches Schreiben',
  'Kündigung / Fristwahrendes Dokument',
  'Vollmacht / Gesellschaftsunterlage',
  'Identitätsnachweis (GwG)',
  'Sonstige Unterlagen',
];

export const CONSULTATION_SLOTS = [
  '09:00',
  '10:30',
  '12:00',
  '14:00',
  '15:30',
  '17:00',
];

export function getUpcomingBusinessDays(count = 8): Array<{ iso: string; dayShort: string; dateDisplay: string; fullLabel: string }> {
  const days: Array<{ iso: string; dayShort: string; dateDisplay: string; fullLabel: string }> = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);

  const weekdayShort = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });
  const dateShort = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit' });
  const fullFmt = new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  while (days.length < count) {
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const iso = cursor.toISOString().slice(0, 10);
      days.push({
        iso,
        dayShort: weekdayShort.format(cursor),
        dateDisplay: dateShort.format(cursor),
        fullLabel: fullFmt.format(cursor),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}
