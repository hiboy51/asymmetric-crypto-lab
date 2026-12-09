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
    <section id={copy.id} aria-labelledby={`${copy.id}-title`} className="relative overflow-hidden" data-hero>
      <div className="pointer-events-none absolute inset-0 grid-paper opacity-70" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pt-16 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-24">
        <div>
          <p className="font-mono text-[11px] tracking-[0.28em] text-cyan uppercase">{pick(copy.kicker)}</p>
          <h1
            id={`${copy.id}-title`}
            className="mt-6 text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            {pick(copy.title)}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper-dim">{pick(copy.lede)}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#/ch01/0"
              className="inline-flex h-11 items-center rounded-md bg-copper px-5 font-mono text-xs tracking-wider text-ink-950 uppercase transition-colors hover:bg-copper-soft"
            >
              {pick(copy.demoHint)}
            </a>
            <a
              href="#sources"
              className="inline-flex h-11 items-center rounded-md border border-white/15 px-5 font-mono text-xs tracking-wider text-paper-dim uppercase transition-colors hover:border-copper/60 hover:text-paper"
            >
              {t('sources')}
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-4 sm:p-6">
          {demo ?? <p className="text-sm text-paper-dim">{t('demoPending')}</p>}
        </div>
      </div>
    </section>
  );
}
