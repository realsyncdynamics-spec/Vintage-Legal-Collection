import { useState } from 'react';
import { ArrowRight, Calendar, ShieldCheck, Scale } from 'lucide-react';
import type { LegalTheme, ThemeId } from '../types';
import { FIRM_PROFILE } from '../data/kanzleiData';

interface HeroSectionProps {
  firmName: string;
  activeTheme: LegalTheme;
  allThemes: LegalTheme[];
  onSelectTheme: (id: ThemeId) => void;
  onStartMandate: () => void;
  onStartAppointment: () => void;
  onStartUpload: () => void;
}

export function HeroSection({
  firmName,
  activeTheme,
  allThemes,
  onSelectTheme,
  onStartMandate,
  onStartAppointment,
  onStartUpload,
}: HeroSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const imageFailed = Boolean(failedImages[activeTheme.id]);

  return (
    <section id="start" className="relative overflow-hidden">
      {/* Main architectural hero viewport */}
      <div className="relative min-h-[580px] lg:min-h-[660px] flex items-end">
        {/* Background photography with resilient fallback */}
        <div className="absolute inset-0">
          {!imageFailed ? (
            <img
              key={activeTheme.heroImage}
              src={activeTheme.heroImage}
              alt={activeTheme.heroAlt}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [activeTheme.id]: true }))
              }
              className="hero-image-drift h-full w-full object-cover object-center"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, var(--bg-elevated), var(--bg-canvas))',
              }}
            >
              <Scale
                className="h-24 w-24 opacity-20"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              />
            </div>
          )}
          <div className="hero-vignette absolute inset-0" aria-hidden="true" />
        </div>

        {/* Subtle top architectural hairline framing inside hero */}
        <div
          className="pointer-events-none absolute inset-4 lg:inset-7 border"
          style={{ borderColor: 'rgba(243, 236, 225, 0.16)' }}
          aria-hidden="true"
        />

        {/* Hero Foreground Copy */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-14 pt-28 lg:px-8 lg:pb-20 lg:pt-36">
          <div className="max-w-2xl editorial-fade" key={activeTheme.id}>
            <p
              className="mb-5 text-xs tracking-[0.18em] uppercase"
              style={{ color: '#D8C9B0' }}
            >
              <span>{FIRM_PROFILE.city}</span>
              <span className="mx-2.5 opacity-60" aria-hidden="true">
                ·
              </span>
              <span>
                {activeTheme.name} – {activeTheme.era}
              </span>
            </p>

            <h1
              className="font-display font-medium leading-[1.04] tracking-tight"
              style={{
                fontSize: 'clamp(2.65rem, 5vw, 4.65rem)',
                color: '#FAF6EE',
                textWrap: 'balance',
              }}
            >
              {FIRM_PROFILE.motto}
            </h1>

            <p
              className="mt-6 max-w-xl text-base leading-relaxed lg:text-lg"
              style={{ color: '#E2D8C8' }}
            >
              {firmName} verbindet klassische deutsche Kanzleikultur und kompromisslose
              Verschwiegenheit mit klaren, geschützten digitalen Mandantenwegen — vom ersten
              Gespräch bis zur sicheren Dokumentenübermittlung.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onStartMandate}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                  borderRadius: 'var(--radius-button)',
                }}
              >
                <span>Mandat anfragen</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onStartAppointment}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 border transition-colors duration-150 cursor-pointer hover:bg-white/10"
                style={{
                  borderColor: 'rgba(250, 246, 238, 0.36)',
                  color: '#FAF6EE',
                  borderRadius: 'var(--radius-button)',
                }}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Termin vereinbaren</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Utility Ribbon + Vintage Legal Collection Quick Switcher */}
      <div
        className="border-y"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          {/* Operational info line */}
          <div
            className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b py-3.5 text-xs"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{FIRM_PROFILE.officeHours}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="font-mono-ref">{FIRM_PROFILE.phone}</span>
            </div>

            <button
              type="button"
              onClick={onStartUpload}
              className="inline-flex items-center gap-2 font-medium transition-colors hover:opacity-80 cursor-pointer whitespace-nowrap"
              style={{ color: 'var(--accent)' }}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geschützter Dokumentenupload</span>
            </button>
          </div>

          {/* 6-Edition Vintage Legal Collection Switcher */}
          <div className="py-4">
            <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
              <span
                className="text-xs tracking-[0.14em] uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                Vintage Legal Collection — Designvariante wählen
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {activeTheme.subtitle}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Kanzlei-Designvarianten der Vintage Legal Collection"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
            >
              {allThemes.map((theme) => {
                const isActive = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectTheme(theme.id)}
                    className="group flex flex-col items-start justify-between border px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--bg-accent-soft)'
                        : 'var(--bg-canvas)',
                      borderColor: isActive
                        ? 'var(--accent)'
                        : 'var(--border-subtle)',
                      borderRadius: 'var(--radius-button)',
                    }}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className="font-mono-ref text-[11px]"
                        style={{
                          color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                        }}
                      >
                        {theme.order} · {theme.era}
                      </span>
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span
                          className="h-2.5 w-2.5 rounded-full border"
                          style={{
                            backgroundColor: theme.swatches[0],
                            borderColor: 'var(--border-subtle)',
                          }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-full border"
                          style={{
                            backgroundColor: theme.swatches[3],
                            borderColor: 'var(--border-subtle)',
                          }}
                        />
                      </span>
                    </div>
                    <span
                      className="mt-1.5 w-full truncate text-xs font-medium whitespace-nowrap"
                      style={{
                        color: isActive
                          ? 'var(--text-primary)'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {theme.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
