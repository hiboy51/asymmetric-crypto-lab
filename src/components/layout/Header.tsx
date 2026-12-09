import { useLocale } from '../../i18n';
import { LanguageToggle } from '../ui/LanguageToggle';

const REPO_URL = 'https://github.com/hiboy51/asymmetric-crypto-lab';

export function Header() {
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
        <a href="#top" className="group flex items-center gap-3">
          <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded border border-copper/50 text-copper">
            ⏻
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-medium text-paper">{t('siteTitle')}</span>
            <span className="hidden font-mono text-[10px] tracking-[0.16em] text-paper-dim uppercase sm:block">
              public-key lab
            </span>
          </span>
        </a>
        <div className="ml-auto flex items-center gap-3">
          <a
            href={REPO_URL}
            className="hidden font-mono text-[11px] text-paper-dim transition-colors hover:text-paper sm:inline"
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
