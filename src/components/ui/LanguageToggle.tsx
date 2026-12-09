import { useLocale } from '../../i18n';
import type { Locale } from '../../lib/types';
import { cn } from '../../lib/cn';

const OPTIONS: { value: Locale; label: string }[] = [
  { value: 'zh', label: '中' },
  { value: 'en', label: 'EN' },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t('language')}
      className={cn('inline-flex items-center rounded-sm border border-line p-0.5', className)}
    >
      {OPTIONS.map((option) => {
        const active = option.value === locale;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={active}
            lang={option.value === 'zh' ? 'zh-CN' : 'en'}
            className={cn(
              'rounded-[3px] px-2 py-0.5 font-mono text-[12px] tracking-[0.1em] transition-colors',
              active ? 'bg-strong text-page' : 'text-dim hover:text-strong',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
