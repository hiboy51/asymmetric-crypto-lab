import { Fragment, type ReactNode } from 'react';
import { useLocale } from '../../i18n';
import type { ChapterCopy, Section } from '../../content/types';
import { Formula } from '../ui/Formula';
import { headline } from '../../lib/headline';
import { keepNumberUnit } from '../../lib/typography';

export interface ChapterLayoutProps {
  copy: ChapterCopy;
  demo?: ReactNode;
  demoFallback?: ReactNode;
}

/** Rough reading-time estimate: 300 Chinese chars or 160 English words per minute. */
function readingMinutes(copy: ChapterCopy, locale: 'zh' | 'en'): number {
  let units = 0;
  for (const section of copy.sections) {
    const blocks = [...section.body[locale], ...(section.bodyAfter?.[locale] ?? [])];
    const text = blocks.join('');
    units += locale === 'zh' ? text.length / 300 : text.split(/\s+/).length / 160;
  }
  return Math.max(2, Math.round(units + copy.sections.length * 0.4));
}

function sectionNumber(chapterNumber: string, index: number): string {
  const chapter = String(Number(chapterNumber));
  return `${chapter}.${index + 1}`;
}

function Paragraphs({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-5">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 24)} className="text-body leading-[1.85] text-text">
          {keepNumberUnit(paragraph)}
        </p>
      ))}
    </div>
  );
}

function DemoLinks({ copy, section }: { copy: ChapterCopy; section: Section }) {
  const { pick } = useLocale();
  if (!section.demoStep && !section.demoJump) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {section.demoStep ? (
        <a
          href={`#/${copy.id}/${section.demoStep.slot ? `${section.demoStep.slot}/` : ''}${section.demoStep.step}`}
          className="inline-flex items-center gap-2 rounded-sm border border-line bg-surface px-4 py-2 text-[14.5px] text-dim transition-colors hover:border-line-strong hover:text-strong"
        >
          <span className="label-micro text-copper">{pick({ zh: '演示', en: 'demo' })}</span>
          {pick(section.demoStep.label)}
          <span aria-hidden="true">→</span>
        </a>
      ) : null}
      {section.demoJump ? (
        <a
          href={`#demo-${copy.id}`}
          className="inline-flex items-center gap-2 rounded-sm border border-line px-4 py-2 text-[14.5px] text-dim transition-colors hover:border-line-strong hover:text-strong"
        >
          {pick(section.demoJump)}
          <span aria-hidden="true">↑</span>
        </a>
      ) : null}
    </div>
  );
}

function KeySpaceTable({ section }: { section: Section }) {
  const { pick, locale } = useLocale();
  const table = section.table;
  if (!table) return null;

  return (
    <figure className="mt-12">
      <figcaption className="flex flex-col gap-2 border-b border-line pb-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-3">
        <span className="label-micro text-copper">{pick(table.caption)}</span>
        <span className="label-micro text-faint">
          {pick({
            zh: '横条按指数刻度：25 → 2⁵⁶ → 2¹²⁸ → 2²⁵⁶',
            en: 'bars on a log scale: 25 → 2⁵⁶ → 2¹²⁸ → 2²⁵⁶',
          })}
        </span>
      </figcaption>

      {/* Stacked cards below sm: a three-column numeric table cannot stay readable at 342px. */}
      <ul className="mt-4 space-y-3 sm:hidden">
        {table.rows.map((row) => (
          <li key={pick(row.cells[0])} className="rounded-md border border-line bg-surface p-4">
            <p className={`text-[17px] font-medium ${row.accent ? 'text-copper' : 'text-strong'}`}>
              {pick(row.cells[0])}
            </p>
            <p className={`mt-1 font-mono text-[15px] ${row.accent ? 'text-copper' : 'text-teal'}`}>
              {keepNumberUnit(pick(row.cells[1]))}
            </p>
            {typeof row.bar === 'number' ? (
              <span aria-hidden="true" className="mt-2 block h-[3px] w-full bg-line/70">
                <span
                  className={`block h-full ${row.accent ? 'bg-copper' : 'bg-teal'}`}
                  style={{ width: `${Math.max((row.bar / 256) * 100, 2)}%` }}
                />
              </span>
            ) : null}
            <p className="mt-2 text-[14.5px] leading-[1.65] text-dim">{keepNumberUnit(pick(row.cells[2]))}</p>
          </li>
        ))}
      </ul>

      <div className="hidden sm:block">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th
                  key={pick(column)}
                  scope="col"
                  className="label-micro w-[26%] border-b border-line py-3 pr-4 text-faint font-normal first:w-[20%] last:w-[40%]"
                >
                  {pick(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={pick(row.cells[0])} className="border-b border-line/70 last:border-b-0">
                <th
                  scope="row"
                  className={`py-5 pr-4 align-top text-[17px] font-medium ${
                    row.accent ? 'text-copper' : 'text-strong'
                  }`}
                >
                  {pick(row.cells[0])}
                </th>
                <td className="w-[30%] py-5 pr-4 align-top">
                  <span className={`font-mono text-[15.5px] ${row.accent ? 'text-copper' : 'text-teal'}`}>
                    {pick(row.cells[1])}
                  </span>
                  {typeof row.bar === 'number' ? (
                    <span aria-hidden="true" className="mt-2 block h-[3px] w-full max-w-[220px] bg-line/70">
                      <span
                        className={`block h-full ${row.accent ? 'bg-copper' : 'bg-teal'}`}
                        style={{ width: `${Math.max((row.bar / 256) * 100, 2)}%` }}
                      />
                    </span>
                  ) : null}
                </td>
                <td className="py-5 align-top text-[15.5px] leading-[1.7] text-dim">{keepNumberUnit(pick(row.cells[2]))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.note ? (
        <p className="mt-6 border-l-2 border-copper/50 bg-raised px-5 py-4 text-[15.5px] leading-[1.75] text-dim">
          {pick(table.note)}
        </p>
      ) : null}
      <p className="mt-2 label-micro text-faint">{locale === 'zh' ? '数据：NIST SP 800-57' : 'Source: NIST SP 800-57'}</p>
    </figure>
  );
}

function DemoBand({ copy, demo, demoFallback }: ChapterLayoutProps) {
  const { pick, t } = useLocale();

  return (
    <div id={`demo-${copy.id}`} className="demo-band scroll-mt-24 border-y border-line">
      <div className="mx-auto max-w-page px-6 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label-micro text-copper">
              {copy.id.toUpperCase()} · {pick({ zh: '实验台', en: 'lab bench' })}
            </p>
            <h3 className="mt-2 max-w-measure text-[27px] leading-[1.3] text-strong">{t('demo')}</h3>
          </div>
          <p className="label-micro text-faint">
            {pick({ zh: '本地计算 · 无上传', en: 'local only · nothing uploaded' })}
          </p>
        </div>
        <p className="mt-2 max-w-measure text-note leading-[1.7] text-dim">{keepNumberUnit(pick(copy.demoHint))}</p>
        <div className="instrument-panel mt-6 p-4 sm:p-6">
          {demo ?? <p className="text-sm text-paper-dim">{demoFallback ?? t('demoPending')}</p>}
        </div>
      </div>
    </div>
  );
}

export function ChapterLayout({ copy, demo, demoFallback }: ChapterLayoutProps) {
  const { pick, t, locale } = useLocale();
  const minutes = readingMinutes(copy, locale);
  const demoIndex = Math.min(copy.demoAfterSection ?? copy.sections.length - 1, copy.sections.length - 1);

  return (
    <section id={copy.id} aria-labelledby={`${copy.id}-title`} className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-page px-6 pt-16">
        <header className="relative border-b border-line pb-10">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[13px] tracking-[0.16em] text-copper">{copy.number}</span>
            <span aria-hidden="true" className="h-px w-14 bg-copper/55" />
            <span className="text-[15.5px] text-dim">{pick(copy.kicker)}</span>
          </div>

          <h2
            id={`${copy.id}-title`}
            className="mt-5 max-w-[760px] text-chapter leading-[1.2] text-strong"
          >
            {headline(pick(copy.title))}
          </h2>
          <p className="mt-5 max-w-measure text-lede leading-[1.75] text-dim">{keepNumberUnit(pick(copy.lede))}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-micro tracking-[0.08em] text-faint">
            <span>
              {t('readingTime')} {minutes} {t('minutes')}
            </span>
            <i aria-hidden="true" className="h-1 w-1 rounded-full bg-copper/70" />
            <span>
              {copy.sections.length} {t('sections')}
            </span>
            <i aria-hidden="true" className="h-1 w-1 rounded-full bg-copper/70" />
            <span>{pick({ zh: '1 个可操作演示', en: '1 interactive demo' })}</span>
          </div>

          <span
            aria-hidden="true"
            data-number={copy.number}
            className="chapter-numeral pointer-events-none absolute right-0 top-0 hidden select-none lg:block"
          />
        </header>
      </div>

      {copy.sections.map((section, index) => {
        const other = locale === 'zh' ? 'en' : 'zh';
        return (
          <Fragment key={pick(section.heading)}>
            <div className="mx-auto max-w-page px-6 pt-12">
              <div className="border-b border-line pb-3">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[13px] tracking-[0.1em] text-copper">
                    {sectionNumber(copy.number, index)}
                  </span>
                  <h3 className="text-section leading-[1.35] text-strong">{headline(pick(section.heading))}</h3>
                </div>
                <p className="mt-1.5 font-mono text-micro tracking-[0.1em] text-faint">{section.heading[other]}</p>
              </div>

              <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,680px)_368px] lg:gap-14">
                <div className="min-w-0">
                  <Paragraphs paragraphs={pick(section.body)} />
                  <DemoLinks copy={copy} section={section} />
                  {section.formula ? (
                    <div className="mt-5 overflow-x-auto rounded-md border border-line bg-surface px-4 py-3">
                      <Formula tex={pick(section.formula)} block />
                    </div>
                  ) : null}
                </div>

                <div className="min-w-0">
                  {section.aside ? (
                    <aside className="rounded-md border border-line border-l-2 border-l-copper bg-raised px-5 py-4">
                      <p className="label-micro text-copper">{keepNumberUnit(pick(section.aside.label))}</p>
                      <p className="mt-2 text-sec leading-[1.75] text-dim">{keepNumberUnit(pick(section.aside.text))}</p>
                    </aside>
                  ) : section.callout ? (
                    <aside className="rounded-md border border-line border-l-2 border-l-copper bg-raised px-5 py-4">
                      <p className="label-micro text-copper">
                        {section.callout.title ? keepNumberUnit(pick(section.callout.title)) : t('note')}
                      </p>
                      <p className="mt-2 text-sec leading-[1.75] text-dim">{keepNumberUnit(pick(section.callout.text))}</p>
                    </aside>
                  ) : null}
                </div>
              </div>

              {section.table ? (
                <div className="mt-2">
                  <KeySpaceTable section={section} />
                </div>
              ) : null}

              {section.bodyAfter ? (
                <div className="mt-10 max-w-measure">
                  <Paragraphs paragraphs={pick(section.bodyAfter)} />
                </div>
              ) : null}
            </div>

            {index === demoIndex ? <DemoBand copy={copy} demo={demo} demoFallback={demoFallback} /> : null}
          </Fragment>
        );
      })}

      <div className="mx-auto grid max-w-page gap-4 px-6 py-12 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="label-micro text-faint">{t('takeaway')}</p>
          <p className="mt-2 text-note leading-[1.75] text-text">{keepNumberUnit(pick(copy.takeaway))}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="label-micro text-faint">{t('misconception')}</p>
          <p className="mt-2 text-note leading-[1.75] text-text">{keepNumberUnit(pick(copy.misconception))}</p>
        </div>
      </div>
    </section>
  );
}
