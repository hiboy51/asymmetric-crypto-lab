import { useLocale } from '../../i18n';
import type { Locale } from '../../lib/types';
import { cn } from '../../lib/cn';

const OPTIONS: { value: Locale; key: 'langZh' | 'langEn' }[] = [
  { value: 'zh', key: 'langZh' },
  { value: 'en', key: 'langEn' },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t('language')}
      className={cn('inline-flex items-center rounded-md border border-white/15 p-0.5', className)}
    >
      {OPTIONS.map((option) => {
        const active = option.value === locale;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={active}
            className={cn(
              'rounded px-2.5 py-1 font-mono text-[11px] transition-colors',
              active ? 'bg-paper text-ink-950' : 'text-paper-dim hover:text-paper',
            )}
          >
            {t(option.key)}
          </button>
        );
      })}
    </div>
  );
}
