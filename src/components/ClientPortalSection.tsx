import { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ActiveServiceTab,
  AppointmentBooking,
  MandateSubmission,
  ThemeId,
  UploadedDocumentRecord,
} from '../types';
import {
  CONSULTATION_SLOTS,
  DOCUMENT_CATEGORIES,
  PRACTICE_AREAS,
  getUpcomingBusinessDays,
} from '../data/kanzleiData';

interface ClientPortalSectionProps {
  activeTab: ActiveServiceTab;
  onTabChange: (tab: ActiveServiceTab) => void;
  activeThemeId: ThemeId;
  firmName: string;
  preselectedPracticeArea: string;
  preselectedNote: string;
  aiAssistantEnabled: boolean;
  onToggleAiAssistant: (enabled: boolean) => void;
  onOpenAiAssistant: (mode: 'chat' | 'phone') => void;
  mandates: MandateSubmission[];
  onAddMandate: (entry: MandateSubmission) => void;
  appointments: AppointmentBooking[];
  onAddAppointment: (entry: AppointmentBooking) => void;
  documents: UploadedDocumentRecord[];
  onAddDocument: (entry: UploadedDocumentRecord) => void;
  onRemoveDocument: (id: string) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  if (window.crypto?.subtle) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `local-${file.size}-${file.lastModified}`;
}

function downloadIcsFile(booking: AppointmentBooking, firmName: string) {
  const [year, month, day] = booking.dateIso.split('-');
  const [hour, minute] = booking.timeSlot.split(':');
  const startStamp = `${year}${month}${day}T${hour}${minute}00`;
  const endHour = String(Number(hour) + 1).padStart(2, '0');
  const endStamp = `${year}${month}${day}T${endHour}${minute}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vintage Legal Collection//Kanzlei Termin//DE',
    'BEGIN:VEVENT',
    `UID:${booking.bookingCode}@kanzlei-muster.de`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:Erstgespräch – ${firmName} (${booking.practiceArea})`,
    `DESCRIPTION:Buchungsreferenz: ${booking.bookingCode}\\nFormat: ${booking.consultationType}\\nAnliegen: ${booking.note || 'Erstberatung'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `termin-${booking.bookingCode.toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ClientPortalSection({
  activeTab,
  onTabChange,
  activeThemeId,
  firmName,
  preselectedPracticeArea,
  preselectedNote,
  aiAssistantEnabled,
  onToggleAiAssistant,
  onOpenAiAssistant,
  mandates,
  onAddMandate,
  appointments,
  onAddAppointment,
  documents,
  onAddDocument,
  onRemoveDocument,
}: ClientPortalSectionProps) {
  const businessDays = useMemo(() => getUpcomingBusinessDays(8), []);

  // Mandate form state
  const [mandateArea, setMandateArea] = useState(
    preselectedPracticeArea || PRACTICE_AREAS[0].title,
  );
  const [urgency, setUrgency] = useState<'Regulär' | 'Fristgebunden' | 'Eilig'>(
    'Regulär',
  );
  const [clientType, setClientType] = useState<'Privatperson' | 'Unternehmen / Organ'>(
    'Unternehmen / Organ',
  );
  const [mandateName, setMandateName] = useState('');
  const [mandateOrg, setMandateOrg] = useState('');
  const [mandateEmail, setMandateEmail] = useState('');
  const [mandatePhone, setMandatePhone] = useState('');
  const [opposingParty, setOpposingParty] = useState('');
  const [mandateSummary, setMandateSummary] = useState('');
  const [mandateConsent, setMandateConsent] = useState(false);
  const [mandateError, setMandateError] = useState('');
  const [lastMandate, setLastMandate] = useState<MandateSubmission | null>(null);

  // Sync external preselection cleanly when user clicks a practice area or lawyer
  const lastAppliedPreselectionRef = useRef({
    area: preselectedPracticeArea,
    note: preselectedNote,
  });
  if (
    preselectedPracticeArea &&
    preselectedPracticeArea !== lastAppliedPreselectionRef.current.area
  ) {
    lastAppliedPreselectionRef.current.area = preselectedPracticeArea;
    setMandateArea(preselectedPracticeArea);
  }

  // Appointment form state
  const [selectedDayIso, setSelectedDayIso] = useState(businessDays[0]?.iso ?? '');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(CONSULTATION_SLOTS[1]);
  const [consultationType, setConsultationType] = useState<
    'Persönlich in der Kanzlei' | 'Videokonferenz' | 'Telefonische Erstberatung'
  >('Persönlich in der Kanzlei');
  const [apptArea, setApptArea] = useState(
    preselectedPracticeArea || PRACTICE_AREAS[0].title,
  );
  const [apptName, setApptName] = useState('');
  const [apptEmail, setApptEmail] = useState('');
  const [apptPhone, setApptPhone] = useState('');
  const [apptNote, setApptNote] = useState(preselectedNote);
  const [apptError, setApptError] = useState('');
  const [lastBooking, setLastBooking] = useState<AppointmentBooking | null>(null);

  if (
    preselectedNote &&
    preselectedNote !== lastAppliedPreselectionRef.current.note
  ) {
    lastAppliedPreselectionRef.current.note = preselectedNote;
    setApptNote(preselectedNote);
    if (preselectedPracticeArea) {
      setApptArea(preselectedPracticeArea);
    }
  }

  // Document upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [docCategory, setDocCategory] = useState(DOCUMENT_CATEGORIES[0]);
  const [docReference, setDocReference] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isHashing, setIsHashing] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleMandateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMandateError('');

    if (!mandateName.trim()) {
      setMandateError('Bitte geben Sie Ihren vollständigen Namen an.');
      return;
    }
    if (!EMAIL_PATTERN.test(mandateEmail.trim())) {
      setMandateError('Bitte geben Sie eine gültige E-Mail-Adresse an.');
      return;
    }
    if (mandateSummary.trim().length < 20) {
      setMandateError(
        'Bitte schildern Sie Ihr Anliegen in mindestens zwei kurzen Sätzen, damit eine erste Zuordnung erfolgen kann.',
      );
      return;
    }
    if (!mandateConsent) {
      setMandateError(
        'Bitte bestätigen Sie den Hinweis zur Datenverarbeitung und anwaltlichen Verschwiegenheit.',
      );
      return;
    }

    const code = `VB-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000),
    )}`;

    const entry: MandateSubmission = {
      id: crypto.randomUUID(),
      referenceCode: code,
      createdAt: new Intl.DateTimeFormat('de-DE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date()),
      practiceArea: mandateArea,
      urgency,
      clientType,
      fullName: mandateName.trim(),
      organization: mandateOrg.trim(),
      email: mandateEmail.trim(),
      phone: mandatePhone.trim(),
      opposingParty: opposingParty.trim(),
      summary: mandateSummary.trim(),
      themeId: activeThemeId,
    };

    onAddMandate(entry);
    setLastMandate(entry);
    setMandateName('');
    setMandateOrg('');
    setMandateEmail('');
    setMandatePhone('');
    setOpposingParty('');
    setMandateSummary('');
    setMandateConsent(false);
  };

  const handleAppointmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApptError('');

    if (!selectedDayIso || !selectedTimeSlot) {
      setApptError('Bitte wählen Sie einen Werktag und ein Zeitfenster aus.');
      return;
    }
    if (!apptName.trim()) {
      setApptError('Bitte geben Sie Ihren vollständigen Namen an.');
      return;
    }
    if (!EMAIL_PATTERN.test(apptEmail.trim())) {
      setApptError('Bitte geben Sie eine gültige E-Mail-Adresse für die Terminbestätigung an.');
      return;
    }

    const dayObj = businessDays.find((d) => d.iso === selectedDayIso);
    const code = `TRM-${String(Math.floor(10000 + Math.random() * 90000))}`;

    const entry: AppointmentBooking = {
      id: crypto.randomUUID(),
      bookingCode: code,
      createdAt: new Intl.DateTimeFormat('de-DE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date()),
      dateIso: selectedDayIso,
      dateLabel: dayObj?.fullLabel ?? selectedDayIso,
      timeSlot: selectedTimeSlot,
      consultationType,
      practiceArea: apptArea,
      fullName: apptName.trim(),
      email: apptEmail.trim(),
      phone: apptPhone.trim(),
      note: apptNote.trim(),
    };

    onAddAppointment(entry);
    setLastBooking(entry);
    setApptName('');
    setApptEmail('');
    setApptPhone('');
    setApptNote('');
  };

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError('');
    setIsHashing(true);

    try {
      const files = Array.from(fileList);
      for (const file of files) {
        if (file.size > 25 * 1024 * 1024) {
          setUploadError(
            `Die Datei „${file.name}“ überschreitet die Einzelgrenze von 25 MB.`,
          );
          continue;
        }
        const sha256 = await computeSha256(file);
        const record: UploadedDocumentRecord = {
          id: crypto.randomUUID(),
          transferCode: `DOK-${String(Math.floor(1000 + Math.random() * 9000))}`,
          uploadedAt: new Intl.DateTimeFormat('de-DE', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date()),
          fileName: file.name,
          fileSizeBytes: file.size,
          mimeType: file.type || 'application/octet-stream',
          category: docCategory,
          referenceNote: docReference.trim() || 'Ohne Aktenzeichen',
          sha256,
        };
        onAddDocument(record);
      }
      setDocReference('');
    } catch {
      setUploadError('Die Prüfsumme der ausgewählten Datei konnte nicht berechnet werden.');
    } finally {
      setIsHashing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-canvas)',
    borderColor: 'var(--border-subtle)',
    color: 'var(--text-primary)',
    borderRadius: 'var(--radius-button)',
  };

  return (
    <section
      id="mandantenportal"
      className="border-b py-20 lg:py-28"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p
              className="text-xs tracking-[0.16em] uppercase"
              style={{ color: 'var(--accent)' }}
            >
              Digitales Mandantenportal
            </p>
            <h2
              className="font-display mt-3 text-3xl font-medium lg:text-5xl"
              style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
            >
              Vertrauliche Mandatswege — direkt, strukturiert und geschützt.
            </h2>
          </div>

          {/* Optional AI Module Toggle inside the Portal header (template configuration) */}
          <div
            className="flex flex-wrap items-center gap-4 border px-4 py-3 text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <div>
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Optionaler KI-Empfang
              </span>
              <span className="mx-2 opacity-50" aria-hidden="true">
                ·
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {aiAssistantEnabled ? 'Aktiviert' : 'Deaktiviert'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleAiAssistant(!aiAssistantEnabled)}
                className="border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--bg-canvas)',
                  borderRadius: 'var(--radius-button)',
                }}
              >
                {aiAssistantEnabled ? 'Ausblenden' : 'Aktivieren'}
              </button>
              {aiAssistantEnabled && (
                <button
                  type="button"
                  onClick={() => onOpenAiAssistant('phone')}
                  className="px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  KI-Telefonassistent testen
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Segmented Portal Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Digitale Kanzleifunktionen"
          className="mt-10 grid grid-cols-1 gap-2 border p-1.5 sm:grid-cols-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          {(
            [
              {
                id: 'mandat',
                num: '01.',
                label: 'Digitale Mandatsanfrage',
                count: mandates.length,
              },
              {
                id: 'termin',
                num: '02.',
                label: 'Online-Terminbuchung',
                count: appointments.length,
              },
              {
                id: 'dokumente',
                num: '03.',
                label: 'Geschützter Dokumentenupload',
                count: documents.length,
              },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onTabChange(tab.id)}
                className="flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium transition-colors duration-150 cursor-pointer"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--accent)'
                    : 'transparent',
                  color: isSelected
                    ? 'var(--accent-contrast)'
                    : 'var(--text-secondary)',
                  borderRadius: 'var(--radius-button)',
                }}
              >
                <span className="truncate whitespace-nowrap">
                  <span className="font-mono-ref mr-2 opacity-80">{tab.num}</span>
                  {tab.label}
                </span>
                {tab.count > 0 && (
                  <span className="font-mono-ref text-xs opacity-85 shrink-0">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Digitale Mandatsanfrage */}
        {activeTab === 'mandat' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 editorial-fade">
            <form
              onSubmit={handleMandateSubmit}
              noValidate
              className="deco-frame lg:col-span-8 p-7 lg:p-9 space-y-6"
            >
              <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3
                  className="font-display text-2xl font-medium lg:text-3xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Unverbindliche digitale Mandatsanfrage
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Ein Mandatsverhältnis kommt erst durch ausdrückliche schriftliche
                  Bestätigung unserer Kanzlei zustande. Alle Angaben werden streng
                  vertraulich behandelt.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="mandate-area"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Rechtsgebiet
                  </label>
                  <select
                    id="mandate-area"
                    value={mandateArea}
                    onChange={(e) => setMandateArea(e.target.value)}
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  >
                    {PRACTICE_AREAS.map((area) => (
                      <option key={area.id} value={area.title}>
                        {area.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Zeitliche Dringlichkeit
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['Regulär', 'Fristgebunden', 'Eilig'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setUrgency(level)}
                        className="border px-2.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                        style={{
                          backgroundColor:
                            urgency === level
                              ? 'var(--bg-accent-soft)'
                              : 'var(--bg-canvas)',
                          borderColor:
                            urgency === level
                              ? 'var(--accent)'
                              : 'var(--border-subtle)',
                          color:
                            urgency === level
                              ? 'var(--text-primary)'
                              : 'var(--text-secondary)',
                          borderRadius: 'var(--radius-button)',
                        }}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <span
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Mandantentyp
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(['Unternehmen / Organ', 'Privatperson'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setClientType(type)}
                        className="border px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                        style={{
                          backgroundColor:
                            clientType === type
                              ? 'var(--bg-accent-soft)'
                              : 'var(--bg-canvas)',
                          borderColor:
                            clientType === type
                              ? 'var(--accent)'
                              : 'var(--border-subtle)',
                          color:
                            clientType === type
                              ? 'var(--text-primary)'
                              : 'var(--text-secondary)',
                          borderRadius: 'var(--radius-button)',
                        }}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="mandate-opposing"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Gegenseite / Beteiligte (Kollisionsprüfung)
                  </label>
                  <input
                    id="mandate-opposing"
                    type="text"
                    value={opposingParty}
                    onChange={(e) => setOpposingParty(e.target.value)}
                    placeholder="Optional: Name oder Gesellschaft"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="mandate-name"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Vollständiger Name *
                  </label>
                  <input
                    id="mandate-name"
                    type="text"
                    required
                    value={mandateName}
                    onChange={(e) => setMandateName(e.target.value)}
                    placeholder="Vor- und Nachname"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="mandate-org"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Unternehmen / Funktion (optional)
                  </label>
                  <input
                    id="mandate-org"
                    type="text"
                    value={mandateOrg}
                    onChange={(e) => setMandateOrg(e.target.value)}
                    placeholder="Firma oder Position"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="mandate-email"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    E-Mail-Adresse *
                  </label>
                  <input
                    id="mandate-email"
                    type="email"
                    required
                    value={mandateEmail}
                    onChange={(e) => setMandateEmail(e.target.value)}
                    placeholder="name@unternehmen.de"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="mandate-phone"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Telefon für Rückruf (optional)
                  </label>
                  <input
                    id="mandate-phone"
                    type="tel"
                    value={mandatePhone}
                    onChange={(e) => setMandatePhone(e.target.value)}
                    placeholder="+49 ..."
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mandate-summary"
                  className="block text-xs font-medium uppercase tracking-[0.1em]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Sachverhalt &amp; Fragestellung *
                </label>
                <textarea
                  id="mandate-summary"
                  rows={4}
                  required
                  value={mandateSummary}
                  onChange={(e) => setMandateSummary(e.target.value)}
                  placeholder="Bitte schildern Sie kurz den Kern Ihres Anliegens sowie etwaige laufende Fristen..."
                  className="mt-2 w-full border px-3.5 py-2.5 text-sm leading-relaxed"
                  style={inputStyle}
                />
              </div>

              <label className="flex items-start gap-3 text-xs leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={mandateConsent}
                  onChange={(e) => setMandateConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                />
                <span style={{ color: 'var(--text-secondary)' }}>
                  Ich willige ein, dass meine Angaben zur Prüfung der Mandatsanfrage und
                  Durchführung einer Interessenkollisionsprüfung gemäß DSGVO verarbeitet
                  werden. Mir ist bekannt, dass durch die Übersendung noch kein
                  Mandatsverhältnis entsteht.
                </span>
              </label>

              {mandateError && (
                <p
                  role="alert"
                  className="border px-4 py-3 text-xs font-medium"
                  style={{
                    borderColor: 'var(--secondary-warm)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Hinweis: {mandateError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  * Pflichtangaben
                </span>
                <button
                  type="submit"
                  className="px-7 py-3 text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  Mandatsanfrage absenden
                </button>
              </div>
            </form>

            {/* Right Sidebar: Confirmation & Recent Inquiries */}
            <aside className="lg:col-span-4 space-y-6">
              {lastMandate ? (
                <div className="deco-frame deco-corners p-6 space-y-4">
                  <div className="flex items-center gap-2.5" style={{ color: 'var(--accent)' }}>
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-[0.12em]">
                      Anfrage protokolliert
                    </span>
                  </div>
                  <h4
                    className="font-display text-2xl font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Referenz {lastMandate.referenceCode}
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Ihre unverbindliche Mandatsanfrage im Bereich{' '}
                    <strong>{lastMandate.practiceArea}</strong> ({lastMandate.urgency}) wurde
                    erfasst. Nutzen Sie diese Referenznummer bei Bedarf auch für den
                    geschützten Dokumentenupload.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDocReference(lastMandate.referenceCode);
                      onTabChange('dokumente');
                    }}
                    className="w-full border px-4 py-2.5 text-xs font-medium uppercase tracking-wider cursor-pointer"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--accent)',
                      borderRadius: 'var(--radius-button)',
                    }}
                  >
                    Unterlagen zu {lastMandate.referenceCode} hochladen
                  </button>
                </div>
              ) : (
                <div className="deco-frame p-6 space-y-3">
                  <h4
                    className="font-display text-xl font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Ablauf der Mandatsprüfung
                  </h4>
                  <ol className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    <li>
                      <strong style={{ color: 'var(--text-primary)' }}>1. Sichtung &amp; Kollisionsprüfung:</strong>{' '}
                      Prüfung auf mögliche Interessenkonflikte gemäß § 43a Abs. 4 BRAO.
                    </li>
                    <li>
                      <strong style={{ color: 'var(--text-primary)' }}>2. Rückmeldung:</strong>{' '}
                      Persönliche Kontaktaufnahme durch das zuständige Dezernat zur Klärung
                      des weiteren Vorgehens und der Vergütung.
                    </li>
                    <li>
                      <strong style={{ color: 'var(--text-primary)' }}>3. Mandatierung:</strong>{' '}
                      Erst nach schriftlicher Vollmacht und Mandatsbestätigung beginnt die
                      anwaltliche Vertretung.
                    </li>
                  </ol>
                </div>
              )}

              {mandates.length > 0 && (
                <div
                  className="border p-5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <h4
                    className="text-xs font-medium uppercase tracking-[0.12em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Ihre übermittelten Anfragen ({mandates.length})
                  </h4>
                  <ul
                    className="mt-3 divide-y"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {mandates.slice(0, 4).map((item) => (
                      <li
                        key={item.id}
                        className="py-3 text-xs"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-ref font-medium" style={{ color: 'var(--accent)' }}>
                            {item.referenceCode}
                          </span>
                          <span style={{ color: 'var(--text-muted)' }}>{item.urgency}</span>
                        </div>
                        <div className="mt-1 font-medium" style={{ color: 'var(--text-primary)' }}>
                          {item.practiceArea}
                        </div>
                        <div className="mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {item.fullName} · {item.createdAt}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* TAB 2: Online-Terminbuchung */}
        {activeTab === 'termin' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 editorial-fade">
            <form
              onSubmit={handleAppointmentSubmit}
              noValidate
              className="deco-frame lg:col-span-8 p-7 lg:p-9 space-y-7"
            >
              <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3
                  className="font-display text-2xl font-medium lg:text-3xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Online-Terminbuchung für Erstgespräche
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Wählen Sie ein passendes Zeitfenster für ein persönliches Gespräch in der
                  Kanzlei, eine geschützte Videokonferenz oder eine telefonische Erstberatung.
                </p>
              </div>

              {/* Step A: Consultation format */}
              <div>
                <span
                  className="block text-xs font-medium uppercase tracking-[0.1em]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Gesprächsformat
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      'Persönlich in der Kanzlei',
                      'Videokonferenz',
                      'Telefonische Erstberatung',
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setConsultationType(mode)}
                      className="border px-3.5 py-3 text-xs font-medium text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor:
                          consultationType === mode
                            ? 'var(--bg-accent-soft)'
                            : 'var(--bg-canvas)',
                        borderColor:
                          consultationType === mode
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                        color:
                          consultationType === mode
                            ? 'var(--text-primary)'
                            : 'var(--text-secondary)',
                        borderRadius: 'var(--radius-button)',
                      }}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step B: Business Day Picker */}
              <div>
                <span
                  className="block text-xs font-medium uppercase tracking-[0.1em]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Verfügbare Werktage
                </span>
                <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {businessDays.map((day) => {
                    const active = selectedDayIso === day.iso;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setSelectedDayIso(day.iso)}
                        className="flex flex-col items-center justify-center border py-2.5 text-center transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active
                            ? 'var(--accent)'
                            : 'var(--bg-canvas)',
                          borderColor: active
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                          color: active
                            ? 'var(--accent-contrast)'
                            : 'var(--text-primary)',
                          borderRadius: 'var(--radius-button)',
                        }}
                      >
                        <span className="text-[11px] opacity-80">{day.dayShort}</span>
                        <span className="font-mono-ref mt-0.5 text-xs font-medium">
                          {day.dateDisplay}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step C: Time slots */}
              <div>
                <span
                  className="block text-xs font-medium uppercase tracking-[0.1em]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Uhrzeit (MEZ / MESZ)
                </span>
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {CONSULTATION_SLOTS.map((slot) => {
                    const active = selectedTimeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTimeSlot(slot)}
                        className="font-mono-ref border py-2.5 text-xs font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active
                            ? 'var(--bg-accent-soft)'
                            : 'var(--bg-canvas)',
                          borderColor: active
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                          color: active
                            ? 'var(--accent)'
                            : 'var(--text-primary)',
                          borderRadius: 'var(--radius-button)',
                        }}
                      >
                        {slot} Uhr
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact details */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="appt-area"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Rechtsgebiet
                  </label>
                  <select
                    id="appt-area"
                    value={apptArea}
                    onChange={(e) => setApptArea(e.target.value)}
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  >
                    {PRACTICE_AREAS.map((area) => (
                      <option key={area.id} value={area.title}>
                        {area.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="appt-name"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Ihr Name *
                  </label>
                  <input
                    id="appt-name"
                    type="text"
                    required
                    value={apptName}
                    onChange={(e) => setApptName(e.target.value)}
                    placeholder="Vor- und Nachname"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="appt-email"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    E-Mail-Adresse *
                  </label>
                  <input
                    id="appt-email"
                    type="email"
                    required
                    value={apptEmail}
                    onChange={(e) => setApptEmail(e.target.value)}
                    placeholder="name@beispiel.de"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="appt-phone"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Telefonnummer (optional)
                  </label>
                  <input
                    id="appt-phone"
                    type="tel"
                    value={apptPhone}
                    onChange={(e) => setApptPhone(e.target.value)}
                    placeholder="+49 ..."
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="appt-note"
                  className="block text-xs font-medium uppercase tracking-[0.1em]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Kurzer Hinweis zum Gesprächsthema (optional)
                </label>
                <input
                  id="appt-note"
                  type="text"
                  value={apptNote}
                  onChange={(e) => setApptNote(e.target.value)}
                  placeholder="z. B. Vertragsprüfung, gewünschter Ansprechpartner"
                  className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                  style={inputStyle}
                />
              </div>

              {apptError && (
                <p
                  role="alert"
                  className="border px-4 py-3 text-xs font-medium"
                  style={{
                    borderColor: 'var(--secondary-warm)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Hinweis: {apptError}
                </p>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-7 py-3 text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Termin verbindlich anfragen</span>
                </button>
              </div>
            </form>

            {/* Right Sidebar: Booking Confirmation & Booked Appointments */}
            <aside className="lg:col-span-4 space-y-6">
              {lastBooking ? (
                <div className="deco-frame deco-corners p-6 space-y-4">
                  <div className="flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-[0.12em]">
                      Termin vorgemerkt
                    </span>
                  </div>
                  <h4
                    className="font-display text-2xl font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {lastBooking.dateLabel}
                  </h4>
                  <p className="font-mono-ref text-xs" style={{ color: 'var(--accent)' }}>
                    {lastBooking.timeSlot} Uhr · Referenz {lastBooking.bookingCode}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Format: {lastBooking.consultationType} · Bereich: {lastBooking.practiceArea}.
                    Das Sekretariat sendet Ihnen die finale Bestätigung per E-Mail.
                  </p>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(lastBooking, firmName)}
                    className="inline-flex w-full items-center justify-center gap-2 border px-4 py-2.5 text-xs font-medium uppercase tracking-wider cursor-pointer"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--accent)',
                      borderRadius: 'var(--radius-button)',
                    }}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kalendereintrag (.ics) laden</span>
                  </button>
                </div>
              ) : (
                <div className="deco-frame p-6 space-y-3">
                  <h4
                    className="font-display text-xl font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Hinweise zur Erstberatung
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Vor Beginn des Gesprächs klären wir stets transparent die anfallenden
                    Erstberatungskosten gemäß Rechtsanwaltsvergütungsgesetz (RVG) oder
                    individueller Vereinbarung.
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    Bei fristgebundenen gerichtlichen oder behördlichen Schreiben teilen Sie
                    uns das Fristdatum bitte unmittelbar im Hinweisfeld mit.
                  </p>
                </div>
              )}

              {appointments.length > 0 && (
                <div
                  className="border p-5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <h4
                    className="text-xs font-medium uppercase tracking-[0.12em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Vorgemerkte Termine ({appointments.length})
                  </h4>
                  <ul
                    className="mt-3 divide-y"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {appointments.slice(0, 4).map((appt) => (
                      <li
                        key={appt.id}
                        className="py-3 text-xs"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-ref font-medium" style={{ color: 'var(--accent)' }}>
                            {appt.bookingCode}
                          </span>
                          <span className="font-mono-ref" style={{ color: 'var(--text-secondary)' }}>
                            {appt.timeSlot} Uhr
                          </span>
                        </div>
                        <div className="mt-1 font-medium" style={{ color: 'var(--text-primary)' }}>
                          {appt.dateLabel}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2" style={{ color: 'var(--text-muted)' }}>
                          <span>{appt.consultationType}</span>
                          <button
                            type="button"
                            onClick={() => downloadIcsFile(appt, firmName)}
                            className="underline hover:opacity-80 cursor-pointer"
                            style={{ color: 'var(--accent)' }}
                          >
                            .ics
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* TAB 3: Geschützter Dokumentenupload */}
        {activeTab === 'dokumente' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 editorial-fade">
            <div className="deco-frame lg:col-span-8 p-7 lg:p-9 space-y-6">
              <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3
                  className="font-display text-2xl font-medium lg:text-3xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Geschützter Dokumentenupload
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Übermitteln Sie Verträge, Bescheide oder Schriftsätze strukturiert an die
                  Kanzlei. Für jedes Dokument wird unmittelbar im Browser eine
                  kryptografische SHA-256-Integritätsprüfsumme erzeugt.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="doc-category"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Dokumentenkategorie
                  </label>
                  <select
                    id="doc-category"
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm"
                    style={inputStyle}
                  >
                    {DOCUMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="doc-ref"
                    className="block text-xs font-medium uppercase tracking-[0.1em]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Aktenzeichen / Mandatsreferenz (optional)
                  </label>
                  <input
                    id="doc-ref"
                    type="text"
                    value={docReference}
                    onChange={(e) => setDocReference(e.target.value)}
                    placeholder="z. B. VB-2026-4821"
                    className="mt-2 w-full border px-3.5 py-2.5 text-sm font-mono-ref"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void processFiles(e.dataTransfer.files);
                }}
                className="flex flex-col items-center justify-center border border-dashed px-6 py-12 text-center transition-colors"
                style={{
                  borderColor: isDragging ? 'var(--accent)' : 'var(--border-strong)',
                  backgroundColor: isDragging
                    ? 'var(--bg-accent-soft)'
                    : 'var(--bg-canvas)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <Upload
                  className="h-7 w-7"
                  style={{ color: 'var(--accent)' }}
                  aria-hidden="true"
                />
                <p
                  className="mt-4 text-sm font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {isHashing
                    ? 'Integritätsprüfsumme (SHA-256) wird berechnet...'
                    : 'Dateien hier ablegen oder vom Gerät auswählen'}
                </p>
                <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Zulässige Formate: PDF, DOCX, JPG, PNG · Maximal 25 MB pro Datei
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                  onChange={(e) => void processFiles(e.target.files)}
                  className="sr-only"
                  id="secure-file-input"
                />
                <button
                  type="button"
                  disabled={isHashing}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 px-6 py-2.5 text-xs font-medium tracking-[0.12em] uppercase cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  Dokument auswählen
                </button>
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="border px-4 py-3 text-xs"
                  style={{
                    borderColor: 'var(--secondary-warm)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {uploadError}
                </p>
              )}

              {/* Uploaded documents table */}
              <div>
                <h4
                  className="text-xs font-medium uppercase tracking-[0.12em]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Übermittlungsprotokoll ({documents.length})
                </h4>

                {documents.length === 0 ? (
                  <p
                    className="mt-3 border p-5 text-xs leading-relaxed"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Derzeit wurden noch keine Dokumente hinzugefügt. Nach Auswahl einer Datei
                    erscheint hier der zugehörige SHA-256-Nachweis samt Übergabereferenz.
                  </p>
                ) : (
                  <ul
                    className="mt-3 divide-y border"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                  >
                    {documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <FileText
                              className="h-4 w-4 shrink-0"
                              style={{ color: 'var(--accent)' }}
                              aria-hidden="true"
                            />
                            <span
                              className="truncate text-sm font-medium"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {doc.fileName}
                            </span>
                          </div>
                          <div
                            className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <span className="font-mono-ref" style={{ color: 'var(--accent)' }}>
                              {doc.transferCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{doc.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-ref">{formatBytes(doc.fileSizeBytes)}</span>
                            <span aria-hidden="true">·</span>
                            <span>Ref: {doc.referenceNote}</span>
                          </div>
                          <div
                            className="font-mono-ref mt-1.5 truncate text-[11px]"
                            style={{ color: 'var(--text-muted)' }}
                            title={`SHA-256: ${doc.sha256}`}
                          >
                            SHA-256: {doc.sha256.slice(0, 36)}…
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveDocument(doc.id)}
                          className="inline-flex items-center gap-1.5 self-start sm:self-center border px-3 py-1.5 text-xs transition-opacity hover:opacity-80 cursor-pointer shrink-0"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                            borderRadius: 'var(--radius-button)',
                          }}
                          aria-label={`${doc.fileName} entfernen`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Entfernen</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Security notice sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="deco-frame p-6 space-y-4">
                <div className="flex items-center gap-2.5" style={{ color: 'var(--accent)' }}>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-medium uppercase tracking-[0.12em]">
                    Vertraulichkeit &amp; Nachweis
                  </span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Die Vorlagenarchitektur sieht eine Ende-zu-Ende-Übertragung über
                  mandantenbezogene Aktenräume sowie eine lückenlose Prüfsumme (SHA-256)
                  zur Dokumentation der Unveränderlichkeit eingereichter Unterlagen vor.
                </p>
                <div
                  className="border-t pt-4 text-xs leading-relaxed"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <div className="flex items-center gap-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                    <ShieldCheck className="h-4 w-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <span>Vorschau-Hinweis</span>
                  </div>
                  <p className="mt-1.5">
                    In dieser interaktiven Vorlagenansicht verbleiben ausgewählte Dateien
                    lokal in Ihrem Browser und werden nicht an Dritte übertragen; die
                    SHA-256-Prüfsumme wird vollständig lokal berechnet.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
