import { Check, Pencil } from 'lucide-react';
import type { LegalTheme, ThemeId } from '../types';
import { FIRM_PROFILE } from '../data/kanzleiData';

interface PortraitAndCollectionProps {
  firmName: string;
  onFirmNameChange: (name: string) => void;
  activeTheme: LegalTheme;
  allThemes: LegalTheme[];
  onSelectTheme: (id: ThemeId) => void;
}

const PRINCIPLES = [
  {
    number: 'I.',
    title: 'Anwaltliche Unabhängigkeit & Verschwiegenheit',
    description:
      'Jede Mandatsbeziehung unterliegt der gesetzlichen Schweigepflicht nach § 43a Abs. 2 BRAO. Vor Mandatsannahme erfolgt stets eine sorgfältige Interessenkollisionsprüfung.',
  },
  {
    number: 'II.',
    title: 'Klare juristische Substanz ohne Überhöhung',
    description:
      'Wir verzichten bewusst auf reißerische Versprechen, pauschale Erfolgsquoten oder inszenierte Bewertungen. Maßstab sind ausschließlich Rechtslage, Sachverhalt und wirtschaftliche Vernunft.',
  },
  {
    number: 'III.',
    title: 'Traditionelle Haltung, zeitgemäße Wege',
    description:
      'Persönliche Erreichbarkeit und ruhige Verhandlungsführung werden ergänzt durch digitale Mandatsaufnahme, verbindliche Online-Terminbuchung und prüfsummengesicherten Dokumentenaustausch.',
  },
];

export function PortraitAndCollection({
  firmName,
  onFirmNameChange,
  activeTheme,
  allThemes,
  onSelectTheme,
}: PortraitAndCollectionProps) {
  return (
    <>
      {/* Section 1: Repräsentatives Kanzleiporträt */}
      <section
        id="kanzlei"
        className="ambient-light-band border-b py-20 lg:py-28"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            {/* Editorial Narrative Column */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <p
                  className="text-xs tracking-[0.16em] uppercase"
                  style={{ color: 'var(--accent)' }}
                >
                  Kanzleiporträt · Grundverständnis
                </p>

                <h2
                  className="font-display mt-3 text-3xl font-medium leading-tight lg:text-5xl"
                  style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
                >
                  Zeitlose Beratungskultur für anspruchsvolle Rechtsfragen.
                </h2>

                <div
                  className="my-7 h-px w-20"
                  style={{ backgroundColor: 'var(--accent)' }}
                  aria-hidden="true"
                />

                <p
                  className="max-w-2xl text-base leading-[1.8] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:leading-none"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Gute anwaltliche Vertretung beginnt nicht mit Lautstärke, sondern mit
                  Sorgfalt. In der Kanzlei {firmName} verbinden wir eine ruhige, auf
                  Verlässlichkeit ausgerichtete Gesprächskultur mit präziser juristischer
                  Analyse. Ob Unternehmensstruktur, Vertragsgestaltung, Nachfolge oder
                  Verteidigung — jedes Mandat wird persönlich, nachvollziehbar und mit
                  angemessener Diskretion geführt.
                </p>
              </div>

              {/* Three Guiding Principles */}
              <div
                className="mt-10 divide-y border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {PRINCIPLES.map((item) => (
                  <div
                    key={item.number}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div
                      className="font-display text-lg font-semibold sm:col-span-1"
                      style={{ color: 'var(--accent)' }}
                    >
                      {item.number}
                    </div>
                    <div className="sm:col-span-11">
                      <h3
                        className="text-sm font-semibold tracking-wide"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="mt-1.5 text-sm leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Architectural Frame & Firm Dossier Column */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="deco-frame deco-corners flex flex-1 flex-col justify-between p-7 lg:p-9">
                <div>
                  <div className="overflow-hidden border" style={{ borderColor: 'var(--border-subtle)' }}>
                    <img
                      src={activeTheme.heroImage}
                      alt={activeTheme.heroAlt}
                      referrerPolicy="no-referrer"
                      className="hero-image-drift aspect-[16/10] w-full object-cover"
                    />
                  </div>
                  <p
                    className="font-display mt-3 text-xs italic"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Abb. {activeTheme.order} — Kanzleiambiente „{activeTheme.name} ({activeTheme.era})“ ·{' '}
                    {activeTheme.subtitle}
                  </p>
                </div>

                <div className="mt-8 border-t pt-7" style={{ borderColor: 'var(--border-subtle)' }}>
                  <p
                    className="font-display text-2xl italic leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    „{FIRM_PROFILE.motto}“
                  </p>
                  <p
                    className="mt-4 text-xs leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {FIRM_PROFILE.templateDisclosure}
                  </p>
                </div>

                {/* Live firm name preview customizer for reusable template demonstration */}
                <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label
                    htmlFor="firm-name-preview"
                    className="flex items-center gap-2 text-xs font-medium tracking-wide"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <span>Kanzleinamen in der Vorlage testen</span>
                  </label>
                  <input
                    id="firm-name-preview"
                    type="text"
                    value={firmName}
                    onChange={(e) => onFirmNameChange(e.target.value)}
                    maxLength={48}
                    placeholder="z. B. Kanzlei Dr. Weber & Kollegen"
                    className="mt-2.5 w-full border px-3.5 py-2.5 text-sm transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                      borderRadius: 'var(--radius-button)',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Complete 6-Theme Vintage Legal Collection Gallery */}
      <section
        id="kollektion"
        className="border-b py-20 lg:py-28"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p
                className="text-xs tracking-[0.16em] uppercase"
                style={{ color: 'var(--accent)' }}
              >
                RealSync Dynamics AI · Vintage Legal Collection
              </p>
              <h2
                className="font-display mt-3 text-3xl font-medium lg:text-5xl"
                style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
              >
                Sechs gestalterische Epochen, eine einheitliche Kanzlei-Architektur.
              </h2>
            </div>
            <p
              className="max-w-md text-sm leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Alle technischen Funktionen — Mandatsanfrage, Terminbuchung, Dokumentenupload
              und optionaler KI-Empfang — bleiben identisch, während jede Kanzlei ihren
              eigenen unverwechselbaren Charakter erhält.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allThemes.map((theme) => {
              const isSelected = theme.id === activeTheme.id;
              return (
                <article
                  key={theme.id}
                  className="flex flex-col justify-between border transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <img
                        src={theme.heroImage}
                        alt={theme.heroAlt}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03] ${
                          theme.id === 'noir-1940' ? 'grayscale contrast-110' : ''
                        }`}
                      />
                    </div>

                    <div className="p-6">
                      <div
                        className="flex items-center justify-between text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span className="font-mono-ref">
                          {theme.order} · {theme.era}
                        </span>
                        <span>{theme.idealFor}</span>
                      </div>

                      <h3
                        className="font-display mt-2 text-2xl font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {theme.name}
                      </h3>

                      <p
                        className="mt-2 text-sm leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {theme.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-4 border-t px-6 py-4"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center gap-1.5" aria-label={`Farbpalette ${theme.name}`}>
                      {theme.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-4 w-4 rounded-full border"
                          style={{
                            backgroundColor: hex,
                            borderColor: 'var(--border-subtle)',
                          }}
                          title={hex}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectTheme(theme.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                        color: isSelected ? 'var(--accent-contrast)' : 'var(--accent)',
                        border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border-strong)'}`,
                        borderRadius: 'var(--radius-button)',
                      }}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{isSelected ? 'Aktiviert' : 'Design wählen'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
