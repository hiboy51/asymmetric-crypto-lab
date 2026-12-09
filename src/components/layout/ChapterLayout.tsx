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
    <section id={copy.id} aria-labelledby={`${copy.id}-title`} className="scroll-mt-24 border-t border-line-1">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[6rem_1fr]">
          <div className="min-w-0 font-mono text-sm text-copper">{copy.number}</div>

          <div className="min-w-0 max-w-3xl">
            <p className="label-micro text-cyan">{pick(copy.kicker)}</p>
            <h2 id={`${copy.id}-title`} className="mt-3 text-h2 leading-[1.15] tracking-tight text-balance">
              {pick(copy.title)}
            </h2>
            <p className="mt-4 text-lede leading-relaxed text-paper-dim">{pick(copy.lede)}</p>

            <div className="mt-10 space-y-10">
              {copy.sections.map((section, index) => (
                <div key={`${copy.id}-s${index}`} className="space-y-3">
                  <h3 className="text-h3 leading-snug text-paper">{pick(section.heading)}</h3>
                  {pick(section.body).map((paragraph) => (
                    <p key={paragraph.slice(0, 24)} className="text-body leading-relaxed text-paper-dim">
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

            <div className="mt-12 rounded-lg border border-line-1 bg-ink-900/40 p-5 shadow-panel sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-1 pb-3">
                <p className="label-micro text-copper">
                  {copy.id.toUpperCase()} · {t('demo')}
                </p>
                <p className="label-micro text-paper-faint">
                  {pick({ zh: '本地计算 · 无上传', en: 'local only · nothing uploaded' })}
                </p>
              </div>
              <p className="mt-3 text-sm text-paper-dim">{pick(copy.demoHint)}</p>
              <div className="mt-5 min-h-[520px] min-w-0 overflow-x-auto sm:min-h-[560px]">{demo ?? demoFallback ?? <p className="text-sm text-paper-dim">{t('demoPending')}</p>}</div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-line-1 p-4">
                <p className="label-micro text-paper-faint">{t('takeaway')}</p>
                <p className="mt-2 text-sm leading-relaxed text-paper">{pick(copy.takeaway)}</p>
              </div>
              <div className="rounded-md border border-line-1 p-4">
                <p className="label-micro text-paper-faint">{t('misconception')}</p>
                <p className="mt-2 text-sm leading-relaxed text-paper">{pick(copy.misconception)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
