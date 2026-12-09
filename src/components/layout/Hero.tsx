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
      className="relative overflow-hidden border-b border-line-1 blueprint"
      data-hero
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pt-16 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-24">
        <div>
          <p className="label-micro text-cyan">{pick(copy.kicker)}</p>
          <h1
            id={`${copy.id}-title`}
            className="mt-6 text-display-xl leading-[1.12] tracking-[0.008em] text-paper"
          >
            {pick(copy.title)}
          </h1>
          <p className="mt-5 max-w-xl text-lede leading-relaxed text-paper-dim">{pick(copy.lede)}</p>

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[10px] tracking-[0.14em] text-paper-faint uppercase">
            <div className="flex items-baseline gap-2">
              <dt>{t('chapters')}</dt>
              <dd className="text-paper">06</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt>{t('demo')}</dt>
              <dd className="text-paper">07</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt>{t('language')}</dt>
              <dd className="text-paper">中 / EN</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#/ch01/0"
              className="inline-flex h-11 items-center rounded-sm bg-copper px-5 font-mono text-[11px] tracking-[0.14em] text-ink-950 uppercase shadow-metal transition-colors hover:bg-copper-soft"
            >
              {t('startChapter')}
            </a>
            <a
              href="#/ch04/0"
              className="inline-flex h-11 items-center rounded-sm border border-line-2 px-5 font-mono text-[11px] tracking-[0.14em] text-paper-dim uppercase transition-colors hover:border-copper/60 hover:text-paper"
            >
              RSA →
            </a>
          </div>
        </div>

        <div className="relative rounded-lg border border-line-2 bg-ink-900/70 p-4 shadow-panel corner-screws sm:p-5">
          <span aria-hidden="true" className="absolute bottom-[10px] left-[10px] h-[5px] w-[5px] rounded-full bg-copper-deep" />
          <span aria-hidden="true" className="absolute right-[10px] bottom-[10px] h-[5px] w-[5px] rounded-full bg-copper-deep" />
          <div className="flex items-center justify-between label-micro text-paper-faint">
            <span>fig. 00 — public / private</span>
            <span className="text-copper">rev. a</span>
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
