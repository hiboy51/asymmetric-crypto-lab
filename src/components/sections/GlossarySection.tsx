import { useLocale } from '../../i18n';
import type { GlossaryEntry } from '../../content/types';

export function GlossarySection({ entries }: { entries: GlossaryEntry[] }) {
  const { pick, t } = useLocale();

  return (
    <section id="glossary" aria-labelledby="glossary-title" className="scroll-mt-24 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-cyan uppercase">reference</p>
        <h2 id="glossary-title" className="mt-3 text-3xl tracking-tight">
          {t('glossary')}
        </h2>
        <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {entries.map((entry) => (
            <div key={entry.id} id={`term-${entry.id}`} className="border-l border-white/10 pl-4">
              <dt className="text-paper">
                {pick(entry.term)}
                {entry.alias ? <span className="ml-2 font-mono text-xs text-paper-dim">{pick(entry.alias)}</span> : null}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-paper-dim">{pick(entry.definition)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
