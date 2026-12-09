import { useLocale } from '../../i18n';
import type { SourceRef } from '../../content/types';

export function SourcesSection({ sources }: { sources: SourceRef[] }) {
  const { pick, t } = useLocale();

  return (
    <section id="sources" aria-labelledby="sources-title" className="scroll-mt-24 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-cyan uppercase">references</p>
        <h2 id="sources-title" className="mt-3 text-3xl tracking-tight">
          {t('readMore')}
        </h2>
        <ol className="mt-8 space-y-4">
          {sources.map((source) => (
            <li key={source.id} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6">
              <div>
                <a
                  className="text-paper underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-copper"
                  href={source.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  {pick(source.title)} ↗
                </a>
                <p className="mt-1 text-xs leading-relaxed text-paper-dim">{pick(source.note)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-xs leading-relaxed text-paper-dim">
          {pick({
            zh: '本页所有加密演示都在浏览器本地运行，不使用真实密钥，也不上传任何数据。教学用小数字仅用于展示原理，不可用于生产。',
            en: 'Every demo runs locally in your browser with toy numbers. Nothing is uploaded, no real keys are used, and none of this is production cryptography.',
          })}
        </p>
      </div>
    </section>
  );
}
