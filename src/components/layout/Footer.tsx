import { useLocale } from '../../i18n';

export function Footer() {
  const { t } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-12 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">asymmetric crypto lab</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-paper-dim">{t('builtNote')}</p>
          <p className="mt-3 text-xs text-paper-dim">© {year} KinnonZ · {t('license')}</p>
        </div>
        <div className="flex flex-col gap-2 font-mono text-[11px] text-paper-dim">
          <a className="transition-colors hover:text-paper" href="#sources">
            {t('sources')} →
          </a>
          <a
            className="transition-colors hover:text-paper"
            href="https://github.com/hiboy51/asymmetric-crypto-lab"
            rel="noreferrer"
            target="_blank"
          >
            {t('github')} ↗
          </a>
          <a className="transition-colors hover:text-paper" href="#top">
            {t('backToTop')} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
