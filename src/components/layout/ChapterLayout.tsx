import type { ReactNode } from 'react';
import { useLocale } from '../../i18n';
import type { ChapterCopy } from '../../content/types';
import { Formula } from '../ui/Formula';
import { Callout } from '../ui/Callout';

export interface ChapterLayoutProps {
  copy: ChapterCopy;
  demo?: ReactNode;
  /** Rendered as a fallback while a chapter demo chunk loads. */
  demoFallback?: ReactNode;
}

export function ChapterLayout({ copy, demo, demoFallback }: ChapterLayoutProps) {
  const { pick, t } = useLocale();

  return (
    <section id={copy.id} aria-labelledby={`${copy.id}-title`} className="scroll-mt-24 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[6rem_1fr]">
          <div className="font-mono text-sm text-copper">{copy.number}</div>

          <div className="max-w-3xl">
            <p className="font-mono text-[11px] tracking-[0.2em] text-cyan uppercase">{pick(copy.kicker)}</p>
            <h2 id={`${copy.id}-title`} className="mt-3 text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
              {pick(copy.title)}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-paper-dim">{pick(copy.lede)}</p>

            <div className="mt-10 space-y-10">
              {copy.sections.map((section, index) => (
                <div key={`${copy.id}-s${index}`} className="space-y-3">
                  <h3 className="text-xl text-paper">{pick(section.heading)}</h3>
                  {pick(section.body).map((paragraph) => (
                    <p key={paragraph.slice(0, 24)} className="text-[15px] leading-relaxed text-paper-dim">
                      {paragraph}
                    </p>
                  ))}
                  {section.formula ? (
                    <div className="rounded-md border border-white/10 bg-ink-900/60 px-4 py-2">
                      <Formula tex={pick(section.formula)} block />
                    </div>
                  ) : null}
                  {section.callout ? (
                    <Callout
                      tone={section.callout.tone}
                      title={section.callout.title ? pick(section.callout.title) : undefined}
                    >
                      {pick(section.callout.text)}
                    </Callout>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="mt-12 rounded-xl border border-white/10 bg-ink-900/40 p-5 sm:p-6">
              <p className="font-mono text-[10px] tracking-[0.2em] text-copper uppercase">{t('demo')}</p>
              <p className="mt-2 text-sm text-paper-dim">{pick(copy.demoHint)}</p>
              <div className="mt-5">{demo ?? demoFallback ?? <p className="text-sm text-paper-dim">{t('demoPending')}</p>}</div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">{t('takeaway')}</p>
                <p className="mt-2 text-sm leading-relaxed text-paper">{pick(copy.takeaway)}</p>
              </div>
              <div className="rounded-lg border border-white/10 p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">{t('misconception')}</p>
                <p className="mt-2 text-sm leading-relaxed text-paper">{pick(copy.misconception)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
