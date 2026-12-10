import { useLocale } from '../../i18n';
import type { GlossaryEntry } from '../../content/types';
import { keepNumberUnit } from '../../lib/typography';

export function GlossarySection({ entries }: { entries: GlossaryEntry[] }) {
  const { pick, t } = useLocale();

  return (
    <section id="glossary" aria-labelledby="glossary-title" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-page px-6 py-16">
        <p className="label-micro text-copper">{pick({ zh: '参考', en: 'reference' })}</p>
        <h2 id="glossary-title" className="mt-3 text-chapter leading-[1.2] text-strong">
          {t('glossary')}
        </h2>
        <dl className="mt-10 grid gap-x-14 gap-y-7 sm:grid-cols-2">
          {entries.map((entry) => (
            <div key={entry.id} id={`term-${entry.id}`} className="border-l border-line pl-5">
              <dt className="text-[17px] text-strong">
                {pick(entry.term)}
                {entry.alias ? (
                  <span className="ml-2 font-mono text-micro tracking-[0.06em] text-faint">{pick(entry.alias)}</span>
                ) : null}
              </dt>
              <dd className="mt-1.5 text-sec leading-[1.75] text-dim text-balance">{keepNumberUnit(pick(entry.definition))}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
