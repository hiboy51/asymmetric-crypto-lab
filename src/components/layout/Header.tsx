import { useLocale } from '../../i18n';
import { LanguageToggle } from '../ui/LanguageToggle';

const REPO_URL = 'https://github.com/hiboy51/asymmetric-crypto-lab';

export function Header() {
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur">
      <div className="mx-auto flex max-w-page items-center gap-4 px-6 py-3">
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
          <span className="font-mono text-[12.5px] tracking-[0.18em] text-strong uppercase">Public-Key Lab</span>
          <span className="hidden text-[15.5px] text-dim sm:inline">· {t('siteTitle')}</span>
        </a>

        <nav aria-label={t('siteTitle')} className="ml-auto flex items-center gap-4">
          <a
            href="#glossary"
            className="hidden text-[15.5px] text-dim transition-colors hover:text-strong sm:inline"
          >
            {t('glossary')}
          </a>
          <a href="#quiz" className="text-[15.5px] text-dim transition-colors hover:text-strong">
            {t('quiz')}
          </a>
          <a
            href={REPO_URL}
            className="hidden font-mono text-[12.5px] tracking-[0.12em] text-dim uppercase transition-colors hover:text-strong sm:inline"
            rel="noreferrer"
            target="_blank"
          >
            GitHub ↗
          </a>
          <LanguageToggle />
        </nav>
      </div>
    </header>
  );
}
