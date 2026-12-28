import type { LegalModalType, LegalTheme } from '../types';
import { FIRM_PROFILE } from '../data/kanzleiData';

interface FooterProps {
  firmName: string;
  activeTheme: LegalTheme;
  onOpenLegalModal: (type: LegalModalType) => void;
}

export function Footer({
  firmName,
  activeTheme,
  onOpenLegalModal,
}: FooterProps) {
  return (
    <footer
      className="py-16 lg:py-20"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="md:col-span-5">
            <a
              href="#start"
              className="font-display text-3xl font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              {firmName}
            </a>
            <p
              className="font-display mt-2 text-lg italic"
              style={{ color: 'var(--accent)' }}
            >
              {FIRM_PROFILE.motto}
            </p>
            <p
              className="mt-4 max-w-sm text-xs leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              Aktive Vorlage: {activeTheme.name} ({activeTheme.era}) ·{' '}
              {activeTheme.subtitle}. Teil der Vintage Legal Collection für RealSync
              Dynamics AI.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <h3
              className="mb-3 text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: 'var(--text-muted)' }}
            >
              Kanzleisitz &amp; Sekretariat
            </h3>
            <p>{FIRM_PROFILE.addressLine1}</p>
            <p>{FIRM_PROFILE.addressLine2}</p>
            <p className="font-mono-ref pt-1">{FIRM_PROFILE.phone}</p>
            <p>{FIRM_PROFILE.email}</p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <h3
              className="mb-3 text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: 'var(--text-muted)' }}
            >
              Navigation &amp; Rechtliches
            </h3>
            <ul className="space-y-2" style={{ color: 'var(--text-secondary)' }}>
              <li>
                <a href="#kanzlei" className="hover:underline">
                  Kanzleiporträt
                </a>
              </li>
              <li>
                <a href="#rechtsgebiete" className="hover:underline">
                  Rechtsgebiete
                </a>
              </li>
              <li>
                <a href="#anwaelte" className="hover:underline">
                  Rechtsanwälte
                </a>
              </li>
              <li>
                <a href="#mandantenportal" className="hover:underline">
                  Mandantenportal
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('impressum')}
                  className="hover:underline cursor-pointer"
                >
                  Impressum
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('datenschutz')}
                  className="hover:underline cursor-pointer"
                >
                  Datenschutz
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-8 flex flex-col justify-between gap-4 text-xs sm:flex-row sm:items-center"
          style={{ color: 'var(--text-muted)' }}
        >
          <p>
            © {new Date().getFullYear()} {firmName} · Vintage Legal Collection
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenLegalModal('impressum')}
              className="hover:underline cursor-pointer"
            >
              Impressum
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('datenschutz')}
              className="hover:underline cursor-pointer"
            >
              Datenschutz
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
