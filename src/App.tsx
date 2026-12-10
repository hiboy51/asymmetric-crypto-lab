import { Suspense, useEffect } from 'react';
import { LocaleProvider, useLocale } from './i18n';
import { chapters, glossary, quiz, sources } from './content';
import { parseHash } from './lib/hashRoute';
import { getDemo } from './chapters/registry';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ChapterRail } from './components/layout/ChapterRail';
import { Hero } from './components/layout/Hero';
import { ChapterLayout } from './components/layout/ChapterLayout';
import { GlossarySection } from './components/sections/GlossarySection';
import { QuizSection } from './components/sections/QuizSection';
import { SourcesSection } from './components/sections/SourcesSection';

const hero = chapters[0];
const body = chapters.slice(1);

function DemoSlot({ chapterId, fallback }: { chapterId: string; fallback: string }) {
  const Demo = getDemo(chapterId);
  if (!Demo) return null;
  return (
    <Suspense fallback={<p className="text-sm text-paper-dim">{fallback}</p>}>
      <Demo />
    </Suspense>
  );
}

function Page() {
  const { t, locale } = useLocale();

  useEffect(() => {
    const title = locale === 'zh' ? t('siteTitle') : `${t('siteTitle')} — ${t('siteTagline')}`;
    document.title = title;
  }, [locale, t]);

  // Deep links and rail links scroll to the chapter; `useChapterStep` handles
  // the step index separately. Lazy demo chunks and webfonts keep growing the
  // page after mount, so a deep link re-anchors once the layout settles.
  useEffect(() => {
    let userMoved = false;
    const markMoved = () => {
      userMoved = true;
    };
    window.addEventListener('wheel', markMoved, { passive: true, once: true });
    window.addEventListener('touchstart', markMoved, { passive: true, once: true });
    window.addEventListener('keydown', markMoved, { once: true });

    const scrollToHash = (smooth: boolean) => {
      const { chapterId, hasStep } = parseHash(window.location.hash);
      if (!chapterId) return;
      const target =
        (hasStep ? document.getElementById(`demo-${chapterId}`) : null) ??
        document.getElementById(chapterId);
      if (!target) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    };

    const initialRoute = parseHash(window.location.hash);
    scrollToHash(false);

    const onHashChange = () => scrollToHash(true);
    const onLoad = () => scrollToHash(false);
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('load', onLoad);

    const timers: number[] = [];
    if (initialRoute.chapterId) {
      for (const delay of [700, 1600]) {
        timers.push(
          window.setTimeout(() => {
            if (!userMoved) scrollToHash(false);
          }, delay),
        );
      }
    }

    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('wheel', markMoved);
      window.removeEventListener('touchstart', markMoved);
      window.removeEventListener('keydown', markMoved);
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div id="top" className="min-h-dvh bg-page text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-strong focus:px-3 focus:py-2 focus:text-page"
      >
        {t('skipToContent')}
      </a>
      <Header />
      <ChapterRail chapters={chapters} />
      <main id="main">
        {hero ? <Hero copy={hero} demo={<DemoSlot chapterId={hero.id} fallback={t('demoPending')} />} /> : null}

        {body.map((chapter) => (
          <ChapterLayout
            key={chapter.id}
            copy={chapter}
            demo={<DemoSlot chapterId={chapter.id} fallback={t('demoPending')} />}
          />
        ))}

        <GlossarySection entries={glossary} />
        <QuizSection questions={quiz} />
        <SourcesSection sources={sources} />
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <LocaleProvider>
      <Page />
    </LocaleProvider>
  );
}
