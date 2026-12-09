import type { ReactNode } from 'react';
import { useLocale } from '../../i18n';
import type { ChapterCopy } from '../../content/types';

export interface HeroProps {
  copy: ChapterCopy;
  demo?: ReactNode;
}

export function Hero({ copy, demo }: HeroProps) {
  const { pick, t } = useLocale();

  return (
    <section
      id={copy.id}
      aria-labelledby={`${copy.id}-title`}
      className="relative overflow-hidden border-b border-line bg-page"
      data-hero
    >
      <div className="mx-auto grid max-w-page gap-12 px-6 pt-16 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-24">
        <div>
          <p className="label-micro text-copper">{pick(copy.kicker)}</p>
          <h1
            id={`${copy.id}-title`}
            className="mt-6 max-w-[620px] text-display-xl leading-[1.12] tracking-[-0.01em] text-strong"
          >
            {pick(copy.title)}
          </h1>
          <p className="mt-6 max-w-[560px] text-lede leading-[1.75] text-dim">{pick(copy.lede)}</p>

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-2 font-mono text-micro tracking-[0.1em] text-faint">
            <div className="flex items-baseline gap-2">
              <dt>{t('chapters')}</dt>
              <dd className="text-strong">06</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt>{t('demo')}</dt>
              <dd className="text-strong">07</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt>{t('language')}</dt>
              <dd className="text-strong">中 / EN</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#/ch01/0"
              className="inline-flex h-12 items-center rounded-sm bg-copper px-6 font-mono text-[13px] tracking-[0.1em] text-page uppercase transition-colors hover:bg-copper-soft"
            >
              {t('startChapter')}
            </a>
            <a
              href="#/ch04/0"
              className="inline-flex h-12 items-center rounded-sm border border-line px-6 font-mono text-[13px] tracking-[0.1em] text-dim uppercase transition-colors hover:border-line-strong hover:text-strong"
            >
              RSA →
            </a>
          </div>
        </div>

        <div className="instrument-panel relative p-4 sm:p-5">
          <div className="flex items-center justify-between label-micro text-paper-faint">
            <span>fig. 00 — public / private</span>
            <span className="text-copper">rev. b</span>
          </div>
          <div className="mt-4">{demo ?? <p className="text-sm text-paper-dim">{t('demoPending')}</p>}</div>
          <div className="mt-4 flex items-center justify-between border-t border-line-1 pt-3 label-micro text-paper-faint">
            <span>{pick({ zh: '公开面 · 任何人都能上锁', en: 'public face · anyone can lock' })}</span>
            <span>01 / 02</span>
          </div>
        </div>
      </div>
    </section>
  );
}
