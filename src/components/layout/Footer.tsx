import { useLocale } from '../../i18n';

export function Footer() {
  const { t } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-page-2">
      <div className="mx-auto grid max-w-page gap-6 px-6 py-12 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="font-mono text-[12.5px] tracking-[0.18em] text-faint uppercase">asymmetric crypto lab</p>
          <p className="mt-2 max-w-md text-[15.5px] leading-[1.7] text-dim">{t('builtNote')}</p>
          <p className="mt-3 text-[13px] text-faint">© {year} KinnonZ · {t('license')}</p>
        </div>
        <div className="flex flex-col gap-2 text-[13px] text-dim">
          <a className="transition-colors hover:text-strong" href="#sources">
            {t('sources')} →
          </a>
          <a
            className="transition-colors hover:text-strong"
            href="https://github.com/hiboy51/asymmetric-crypto-lab"
            rel="noreferrer"
            target="_blank"
          >
            {t('github')} ↗
          </a>
          <a className="transition-colors hover:text-strong" href="#top">
            {t('backToTop')} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
