import { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { PRACTICE_AREAS } from '../data/kanzleiData';

interface PracticeAreasSectionProps {
  onSelectAreaForMandate: (areaTitle: string) => void;
}

export function PracticeAreasSection({
  onSelectAreaForMandate,
}: PracticeAreasSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(PRACTICE_AREAS[0].id);
  const activeArea =
    PRACTICE_AREAS.find((area) => area.id === selectedId) ?? PRACTICE_AREAS[0];

  return (
    <section
      id="rechtsgebiete"
      className="border-b py-20 lg:py-28"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="max-w-2xl">
          <p
            className="text-xs tracking-[0.16em] uppercase"
            style={{ color: 'var(--accent)' }}
          >
            Beratungsfelder
          </p>
          <h2
            className="font-display mt-3 text-3xl font-medium lg:text-5xl"
            style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
          >
            Rechtsgebiete mit klarer Spezialisierung.
          </h2>
          <p
            className="mt-4 text-sm leading-relaxed lg:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Wählen Sie ein Rechtsgebiet aus, um Schwerpunkte, Beratungsrahmen und den
            direkten Weg zur Mandatsanfrage einzusehen.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Numbered Editorial Index */}
          <div
            className="lg:col-span-5 divide-y border-y"
            style={{ borderColor: 'var(--border-subtle)' }}
            role="tablist"
            aria-label="Rechtsgebiete"
          >
            {PRACTICE_AREAS.map((area) => {
              const isSelected = area.id === activeArea.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(area.id)}
                  className="group flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition-colors duration-150 cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--bg-accent-soft)'
                      : 'transparent',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span
                      className="font-mono-ref text-xs shrink-0"
                      style={{
                        color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                      }}
                    >
                      {area.number}.
                    </span>
                    <div className="min-w-0">
                      <div
                        className="font-display text-xl font-medium lg:text-2xl truncate"
                        style={{
                          color: isSelected
                            ? 'var(--text-primary)'
                            : 'var(--text-secondary)',
                        }}
                      >
                        {area.title}
                      </div>
                      <div
                        className="mt-0.5 text-xs truncate"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {area.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      isSelected ? 'translate-x-0.5' : 'opacity-40 group-hover:opacity-80'
                    }`}
                    style={{ color: isSelected ? 'var(--accent)' : 'var(--text-muted)' }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Selected Practice Area Dossier */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              key={activeArea.id}
              className="deco-frame deco-corners editorial-fade flex flex-1 flex-col justify-between p-7 lg:p-10"
            >
              <div>
                <div
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span className="font-mono-ref" style={{ color: 'var(--accent)' }}>
                    Rechtsgebiet {activeArea.number}
                  </span>
                  <span>{activeArea.subtitle}</span>
                </div>

                <h3
                  className="font-display mt-3 text-3xl font-medium lg:text-4xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {activeArea.title}
                </h3>

                <p
                  className="mt-4 text-sm leading-[1.8] lg:text-base"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {activeArea.summary}
                </p>

                <div
                  className="mt-7 border-t pt-6"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <h4
                    className="text-xs font-medium tracking-[0.14em] uppercase"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Wesentliche Tätigkeitsschwerpunkte
                  </h4>
                  <ul className="mt-4 space-y-3">
                    {activeArea.scopeItems.map((scope, index) => (
                      <li
                        key={scope}
                        className="flex items-baseline gap-3 text-sm leading-relaxed"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span
                          className="font-mono-ref text-xs shrink-0"
                          style={{ color: 'var(--accent)' }}
                        >
                          0{index + 1}
                        </span>
                        <span>{scope}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div
                className="mt-8 flex flex-col gap-5 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <p className="text-xs leading-relaxed max-w-sm" style={{ color: 'var(--text-muted)' }}>
                  {activeArea.typicalMandatesNote}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectAreaForMandate(activeArea.title)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  <span>Mandat hierzu anfragen</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
