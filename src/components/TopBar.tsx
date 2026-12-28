import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  firmName: string;
  onNavigateToMandate: () => void;
}

const NAV_LINKS = [
  { href: '#kanzlei', label: 'Kanzlei' },
  { href: '#rechtsgebiete', label: 'Rechtsgebiete' },
  { href: '#anwaelte', label: 'Anwälte' },
  { href: '#mandantenportal', label: 'Mandantenportal' },
  { href: '#kollektion', label: 'Kollektion' },
];

export function TopBar({ firmName, onNavigateToMandate }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#start"
          className="font-display text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
          style={{ color: 'var(--text-primary)' }}
        >
          {firmName}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--text-primary)] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[var(--accent)] after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateToMandate}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
              borderRadius: 'var(--radius-button)',
            }}
          >
            Mandatsanfrage
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center md:hidden border cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              borderRadius: 'var(--radius-button)',
            }}
            aria-label={mobileOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          className="border-t px-6 py-5 md:hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <nav className="flex flex-col gap-3" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-medium transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateToMandate();
              }}
              className="mt-2 w-full px-5 py-3 text-xs font-medium tracking-wider uppercase text-center cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
                borderRadius: 'var(--radius-button)',
              }}
            >
              Mandatsanfrage stellen
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
