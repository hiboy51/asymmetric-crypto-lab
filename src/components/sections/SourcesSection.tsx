import { useLocale } from '../../i18n';
import type { SourceRef } from '../../content/types';
import { keepNumberUnit } from '../../lib/typography';

export function SourcesSection({ sources }: { sources: SourceRef[] }) {
  const { pick, t } = useLocale();

  return (
    <section id="sources" aria-labelledby="sources-title" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-page px-6 py-16">
        <p className="label-micro text-copper">{pick({ zh: '参考', en: 'references' })}</p>
        <h2 id="sources-title" className="mt-3 text-chapter leading-[1.2] text-strong">
          {t('readMore')}
        </h2>
        <ol className="mt-10 max-w-measure space-y-5">
          {sources.map((source) => (
            <li key={source.id}>
              <a
                className="text-[16.5px] leading-[1.7] text-copper underline decoration-copper/30 underline-offset-4 transition-colors hover:text-copper-soft"
                href={source.url}
                rel="noreferrer"
                target="_blank"
              >
                {keepNumberUnit(pick(source.title))} ↗
              </a>
              <p className="mt-1 text-[14.5px] leading-[1.7] text-dim">{keepNumberUnit(pick(source.note))}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-measure text-[14.5px] leading-[1.75] text-faint">
          {pick({
            zh: '本页所有加密演示都在浏览器本地运行，不使用真实密钥，也不上传任何数据。教学用小数字仅用于展示原理，不可用于生产。',
            en: 'Every demo runs locally in your browser with toy numbers. Nothing is uploaded, no real keys are used, and none of this is production cryptography.',
          })}
        </p>
      </div>
    </section>
  );
}
