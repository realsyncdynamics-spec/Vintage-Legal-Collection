import { Calendar } from 'lucide-react';
import { LAWYER_PROFILES } from '../data/kanzleiData';

interface LawyersSectionProps {
  onBookWithLawyer: (practiceArea: string, lawyerName: string) => void;
}

export function LawyersSection({ onBookWithLawyer }: LawyersSectionProps) {
  return (
    <section
      id="anwaelte"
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
              Rechtsanwälte &amp; Qualifikationen
            </p>
            <h2
              className="font-display mt-3 text-3xl font-medium lg:text-5xl"
              style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
            >
              Persönliche Verantwortung in jedem Mandat.
            </h2>
          </div>

          <p
            className="max-w-md text-xs leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            Sachliche Berufsangaben ohne fiktive Auszeichnungen oder Erfolgsquoten. Alle
            Zulassungen, Fachanwaltstitel und Kammerzugehörigkeiten werden je Kanzlei
            individuell gepflegt.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {LAWYER_PROFILES.map((lawyer) => (
            <article
              key={lawyer.id}
              className="deco-frame deco-corners flex flex-col justify-between p-7 lg:p-8"
              style={{ backgroundColor: 'var(--bg-canvas)' }}
            >
              <div>
                {/* Classical monogram seal & header */}
                <div className="flex items-center justify-between gap-4">
                  <div
                    className="flex h-16 w-16 items-center justify-center border"
                    style={{
                      borderColor: 'var(--border-strong)',
                      backgroundColor: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-card)',
                    }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 64 64" className="h-14 w-14">
                      <rect
                        x="4"
                        y="4"
                        width="56"
                        height="56"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.75"
                        style={{ color: 'var(--border-subtle)' }}
                      />
                      <path
                        d="M12 12 L20 12 M12 12 L12 20 M52 52 L44 52 M52 52 L52 44"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        style={{ color: 'var(--accent)' }}
                      />
                      <text
                        x="32"
                        y="39"
                        textAnchor="middle"
                        className="font-display"
                        fontSize="22"
                        fontWeight="500"
                        fill="currentColor"
                        style={{ color: 'var(--accent)' }}
                      >
                        {lawyer.initials}
                      </text>
                    </svg>
                  </div>

                  <span
                    className="text-xs tracking-wide"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {lawyer.officeLocation}
                  </span>
                </div>

                <h3
                  className="font-display mt-6 text-2xl font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {lawyer.name}
                </h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--accent)' }}>
                  {lawyer.role}
                </p>

                {/* Structured Qualification Dossier */}
                <dl
                  className="mt-6 divide-y border-t text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <dt
                      className="uppercase tracking-[0.12em]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Zulassung
                    </dt>
                    <dd
                      className="mt-1 leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {lawyer.admission}
                    </dd>
                  </div>

                  <div className="py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <dt
                      className="uppercase tracking-[0.12em]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Tätigkeitsschwerpunkte
                    </dt>
                    <dd
                      className="mt-1 leading-relaxed"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {lawyer.focusAreas.join(' · ')}
                    </dd>
                  </div>

                  <div className="py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <dt
                      className="uppercase tracking-[0.12em]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Sprachen
                    </dt>
                    <dd
                      className="mt-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {lawyer.languages.join(' · ')}
                    </dd>
                  </div>

                  <div className="py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <dt
                      className="uppercase tracking-[0.12em]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Qualifikationshinweis
                    </dt>
                    <dd
                      className="mt-1 leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {lawyer.qualificationNote}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() =>
                    onBookWithLawyer(lawyer.focusAreas[0], lawyer.name)
                  }
                  className="inline-flex w-full items-center justify-center gap-2 border px-4 py-2.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap transition-colors duration-150 cursor-pointer hover:opacity-85"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent)',
                    backgroundColor: 'var(--bg-accent-soft)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Erstgespräch vereinbaren</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
