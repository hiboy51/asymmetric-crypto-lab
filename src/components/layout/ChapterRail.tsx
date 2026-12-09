import { useLocale } from '../../i18n';
import { useRouteState } from '../../lib/hashRoute';
import type { ChapterCopy } from '../../content/types';
import { cn } from '../../lib/cn';

export function ChapterRail({ chapters }: { chapters: ChapterCopy[] }) {
  const { t, locale } = useLocale();
  const route = useRouteState();

  return (
    <nav aria-label={t('chapters')} className="border-b border-white/10 bg-ink-950/60">
      <ol className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {chapters.map((chapter) => {
          const active = route.chapterId === chapter.id;
          return (
            <li key={chapter.id} className="shrink-0">
              <a
                href={`#/${chapter.id}/0`}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded px-2 py-1 font-mono text-[11px] transition-colors',
                  active ? 'bg-white/10 text-paper' : 'text-paper-dim hover:text-paper',
                )}
              >
                <span className={active ? 'text-copper' : 'text-paper-dim'}>{chapter.number}</span>
                <span className="max-w-[9rem] truncate">{chapter.title[locale]}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
