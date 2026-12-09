import { useLocale } from '../../i18n';
import { LanguageToggle } from '../ui/LanguageToggle';

const REPO_URL = 'https://github.com/hiboy51/asymmetric-crypto-lab';

export function Header() {
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-line-1 bg-ink-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
        <a href="#top" className="group flex items-center gap-2.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 text-copper"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <circle cx="8.5" cy="12" r="4.6" />
            <path d="M13.1 12H22M17.8 12v3.4M21 12v2.4" strokeLinecap="square" />
          </svg>
          <span className="font-mono text-[11px] tracking-[0.22em] text-paper uppercase">Public-Key Lab</span>
          <span className="hidden text-xs text-paper-faint sm:inline">· {t('siteTitle')}</span>
        </a>
        <div className="ml-auto flex items-center gap-3">
          <a
            href={REPO_URL}
            className="hidden font-mono text-[10px] tracking-[0.14em] text-paper-faint uppercase transition-colors hover:text-paper sm:inline"
            rel="noreferrer"
            target="_blank"
          >
            GitHub ↗
          </a>
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
