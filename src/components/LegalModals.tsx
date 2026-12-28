import { X } from 'lucide-react';
import type { LegalModalType } from '../types';
import { FIRM_PROFILE } from '../data/kanzleiData';

interface LegalModalsProps {
  modalType: LegalModalType;
  firmName: string;
  onClose: () => void;
}

export function LegalModals({ modalType, firmName, onClose }: LegalModalsProps) {
  if (!modalType) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="deco-frame relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h2
            id="legal-modal-title"
            className="font-display text-2xl font-medium lg:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {modalType === 'impressum'
              ? 'Impressum & Pflichtangaben'
              : 'Datenschutz & Vertraulichkeit'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center border cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              borderRadius: 'var(--radius-button)',
            }}
            aria-label="Fenster schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="overflow-y-auto px-6 py-6 text-sm leading-relaxed space-y-6"
          style={{ color: 'var(--text-secondary)' }}
        >
          {modalType === 'impressum' ? (
            <>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Strukturierte Mustervorlage für Pflichtangaben gemäß § 5 DDG, DL-InfoV und
                berufsrechtlichen Vorschriften für Rechtsanwälte in Deutschland. Bei
                Produktivsetzung durch eine Kanzlei sind die realen Register- und
                Kammerdaten einzusetzen.
              </p>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Diensteanbieter (§ 5 DDG)
                </h3>
                <p style={{ color: 'var(--text-primary)' }}>
                  {firmName} — {FIRM_PROFILE.legalForm}
                </p>
                <p>{FIRM_PROFILE.addressLine1}</p>
                <p>{FIRM_PROFILE.addressLine2}</p>
                <p>
                  Telefon: <span className="font-mono-ref">{FIRM_PROFILE.phone}</span> · E-Mail:{' '}
                  {FIRM_PROFILE.email}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Berufsbezeichnung &amp; zuständige Kammer
                </h3>
                <p>
                  Die gesetzliche Berufsbezeichnung „Rechtsanwalt“ bzw. „Rechtsanwältin“
                  wurde in der Bundesrepublik Deutschland verliehen. Die Angaben zur
                  zuständigen Rechtsanwaltskammer (Aufsichtsbehörde), zum
                  Partnerschaftsregister sowie zur Umsatzsteuer-Identifikationsnummer
                  werden kanzleispezifisch ergänzt.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Maßgebliche berufsrechtliche Regelungen
                </h3>
                <p>
                  Es gelten insbesondere die Bundesrechtsanwaltsordnung (BRAO), die
                  Berufsordnung für Rechtsanwälte (BORA), die Fachanwaltsordnung (FAO), das
                  Rechtsanwaltsvergütungsgesetz (RVG) sowie die Berufsregeln der
                  Rechtsanwälte der Europäischen Union (CCBE). Abrufbar über die
                  Bundesrechtsanwaltskammer unter www.brak.de.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Berufshaftpflichtversicherung &amp; Schlichtungsstelle
                </h3>
                <p>
                  Angaben zum Versicherer und räumlichen Geltungsbereich gemäß § 51 BRAO
                  sowie Hinweis auf die Schlichtungsstelle der Rechtsanwaltschaft
                  (Rauchstraße 26, 10787 Berlin) gemäß § 36 VSBG werden für jede
                  Kanzleikonfiguration individuell hinterlegt.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  1. Verantwortliche Stelle &amp; anwaltliche Verschwiegenheit
                </h3>
                <p>
                  Verantwortlich für die Datenverarbeitung im Sinne der DSGVO ist die
                  jeweilige Kanzlei ({firmName}). Über die gesetzlichen Anforderungen der
                  DSGVO hinaus unterliegen sämtliche mandatsbezogenen Informationen der
                  strengen anwaltlichen Schweigepflicht gemäß § 43a Abs. 2 BRAO und § 203
                  StGB.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  2. Digitale Mandatsanfrage &amp; Online-Terminbuchung
                </h3>
                <p>
                  Die im Rahmen einer Mandatsanfrage oder Terminbuchung eingegebenen Daten
                  werden ausschließlich zur Bearbeitung Ihrer Anfrage, zur gesetzlich
                  vorgeschriebenen Interessenkollisionsprüfung und zur
                  Terminvorbereitung verarbeitet (Art. 6 Abs. 1 lit. b und lit. f DSGVO).
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  3. Geschützter Dokumentenupload
                </h3>
                <p>
                  Für den Dokumentenaustausch wird für jede Datei eine SHA-256-Prüfsumme
                  zur Integritätssicherung erstellt. In dieser interaktiven
                  Vorlagenansicht verbleiben Ihre Eingaben und Dateimetadaten ausschließlich
                  lokal im Speicher Ihres Browsers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  4. Optionaler KI-Empfang (Chatbot &amp; Telefonassistent)
                </h3>
                <p>
                  Sofern eine Kanzlei das optionale KI-Empfangsmodul aktiviert, dient dieses
                  ausschließlich der organisatorischen Erstorientierung und strukturierten
                  Gesprächsannahme. Geben Sie im Chat keine besonders schutzbedürftigen
                  personenbezogenen Daten oder vertraulichen Beweismittel ein; nutzen Sie
                  hierfür den persönlichen Kontakt oder den geschützten Mandantenbereich.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  5. Betroffenenrechte
                </h3>
                <p>
                  Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16
                  DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18
                  DSGVO), Datenübertragbarkeit (Art. 20 DSGVO) sowie Beschwerde bei einer
                  Datenschutzaufsichtsbehörde (Art. 77 DSGVO).
                </p>
              </section>
            </>
          )}
        </div>

        <div
          className="flex justify-end border-t px-6 py-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-medium uppercase tracking-wider cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
              borderRadius: 'var(--radius-button)',
            }}
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
}
