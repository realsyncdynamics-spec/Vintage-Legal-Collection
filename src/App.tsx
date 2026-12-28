import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { PortraitAndCollection } from './components/PortraitAndCollection';
import { PracticeAreasSection } from './components/PracticeAreasSection';
import { LawyersSection } from './components/LawyersSection';
import { ClientPortalSection } from './components/ClientPortalSection';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { Footer } from './components/Footer';
import { LegalModals } from './components/LegalModals';
import { VINTAGE_LEGAL_THEMES, getThemeById } from './data/themes';
import { FIRM_PROFILE } from './data/kanzleiData';
import type {
  ActiveServiceTab,
  AppointmentBooking,
  LegalModalType,
  MandateSubmission,
  ThemeId,
  UploadedDocumentRecord,
} from './types';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = readStoredJson<string>('vlc_theme_id', 'gentleman-1920');
    return getThemeById(saved).id;
  });

  const [firmName, setFirmName] = useState<string>(() =>
    readStoredJson<string>('vlc_firm_name', FIRM_PROFILE.name),
  );

  const [activeServiceTab, setActiveServiceTab] = useState<ActiveServiceTab>('mandat');
  const [preselectedArea, setPreselectedArea] = useState<string>('');
  const [preselectedNote, setPreselectedNote] = useState<string>('');
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  const [aiAssistantEnabled, setAiAssistantEnabled] = useState<boolean>(() =>
    readStoredJson<boolean>('vlc_ai_enabled', true),
  );
  const [aiDrawerOpen, setAiDrawerOpen] = useState<boolean>(false);
  const [aiMode, setAiMode] = useState<'chat' | 'phone'>('chat');

  const [mandates, setMandates] = useState<MandateSubmission[]>(() =>
    readStoredJson<MandateSubmission[]>('vlc_mandates', []),
  );
  const [appointments, setAppointments] = useState<AppointmentBooking[]>(() =>
    readStoredJson<AppointmentBooking[]>('vlc_appointments', []),
  );
  const [documents, setDocuments] = useState<UploadedDocumentRecord[]>(() =>
    readStoredJson<UploadedDocumentRecord[]>('vlc_documents', []),
  );

  const activeTheme = getThemeById(themeId);
  const displayFirmName = firmName.trim() || FIRM_PROFILE.name;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme.id);
    try {
      window.localStorage.setItem('vlc_theme_id', JSON.stringify(activeTheme.id));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTheme.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem('vlc_firm_name', JSON.stringify(firmName));
    } catch {
      // Ignore storage errors
    }
  }, [firmName]);

  useEffect(() => {
    try {
      window.localStorage.setItem('vlc_ai_enabled', JSON.stringify(aiAssistantEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [aiAssistantEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem('vlc_mandates', JSON.stringify(mandates));
    } catch {
      // Ignore storage errors
    }
  }, [mandates]);

  useEffect(() => {
    try {
      window.localStorage.setItem('vlc_appointments', JSON.stringify(appointments));
    } catch {
      // Ignore storage errors
    }
  }, [appointments]);

  useEffect(() => {
    try {
      window.localStorage.setItem('vlc_documents', JSON.stringify(documents));
    } catch {
      // Ignore storage errors
    }
  }, [documents]);

  const scrollToPortal = (tab: ActiveServiceTab) => {
    setActiveServiceTab(tab);
    const el = document.getElementById('mandantenportal');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      <TopBar
        firmName={displayFirmName}
        onNavigateToMandate={() => scrollToPortal('mandat')}
      />

      <main>
        <HeroSection
          firmName={displayFirmName}
          activeTheme={activeTheme}
          allThemes={VINTAGE_LEGAL_THEMES}
          onSelectTheme={setThemeId}
          onStartMandate={() => scrollToPortal('mandat')}
          onStartAppointment={() => scrollToPortal('termin')}
          onStartUpload={() => scrollToPortal('dokumente')}
        />

        <PortraitAndCollection
          firmName={firmName}
          onFirmNameChange={setFirmName}
          activeTheme={activeTheme}
          allThemes={VINTAGE_LEGAL_THEMES}
          onSelectTheme={setThemeId}
        />

        <PracticeAreasSection
          onSelectAreaForMandate={(areaTitle) => {
            setPreselectedArea(areaTitle);
            scrollToPortal('mandat');
          }}
        />

        <LawyersSection
          onBookWithLawyer={(practiceArea, lawyerName) => {
            setPreselectedArea(practiceArea);
            setPreselectedNote(`Gewünschter Ansprechpartner: ${lawyerName}`);
            scrollToPortal('termin');
          }}
        />

        <ClientPortalSection
          activeTab={activeServiceTab}
          onTabChange={setActiveServiceTab}
          activeThemeId={activeTheme.id}
          firmName={displayFirmName}
          preselectedPracticeArea={preselectedArea}
          preselectedNote={preselectedNote}
          aiAssistantEnabled={aiAssistantEnabled}
          onToggleAiAssistant={(enabled) => {
            setAiAssistantEnabled(enabled);
            if (!enabled) setAiDrawerOpen(false);
          }}
          onOpenAiAssistant={(mode) => {
            setAiAssistantEnabled(true);
            setAiMode(mode);
            setAiDrawerOpen(true);
          }}
          mandates={mandates}
          onAddMandate={(entry) => setMandates((prev) => [entry, ...prev])}
          appointments={appointments}
          onAddAppointment={(entry) => setAppointments((prev) => [entry, ...prev])}
          documents={documents}
          onAddDocument={(entry) => setDocuments((prev) => [entry, ...prev])}
          onRemoveDocument={(id) =>
            setDocuments((prev) => prev.filter((doc) => doc.id !== id))
          }
        />
      </main>

      <Footer
        firmName={displayFirmName}
        activeTheme={activeTheme}
        onOpenLegalModal={setLegalModal}
      />

      <AiAssistantWidget
        enabled={aiAssistantEnabled}
        isOpen={aiDrawerOpen}
        activeMode={aiMode}
        firmName={displayFirmName}
        styleTitle={`${activeTheme.name} – ${activeTheme.era}`}
        onOpenChange={setAiDrawerOpen}
        onModeChange={setAiMode}
      />

      <LegalModals
        modalType={legalModal}
        firmName={displayFirmName}
        onClose={() => setLegalModal(null)}
      />
    </div>
  );
}
