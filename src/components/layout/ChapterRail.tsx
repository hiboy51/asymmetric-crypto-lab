import { useLocale } from '../../i18n';
import { useRouteState } from '../../lib/hashRoute';
import type { ChapterCopy } from '../../content/types';
import { cn } from '../../lib/cn';

export function ChapterRail({ chapters }: { chapters: ChapterCopy[] }) {
  const { t, locale } = useLocale();
  const route = useRouteState();

  return (
    <nav aria-label={t('chapters')} className="border-b border-line bg-page/75">
      <ol className="mx-auto flex max-w-page gap-1 overflow-x-auto px-6 [mask-image:linear-gradient(to_right,black_90%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {chapters.map((chapter) => {
          const active = route.chapterId === chapter.id;
          return (
            <li key={chapter.id} className="shrink-0">
              <a
                href={`#/${chapter.id}/0`}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex items-center gap-2 border-b-2 px-2 py-2 font-mono text-[12.5px] transition-colors',
                  active
                    ? 'border-copper text-strong'
                    : 'border-transparent text-dim hover:text-strong',
                )}
              >
                <span className={active ? 'text-copper' : 'text-faint'}>{chapter.number}</span>
                <span className="max-w-[10rem] truncate">{chapter.title[locale]}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
