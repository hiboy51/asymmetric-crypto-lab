import type { ChapterCopy, ChapterId, GlossaryEntry, QuizQuestion, SourceRef } from './types';
import ch00 from './ch00';
import ch01 from './ch01';
import ch02 from './ch02';
import ch03 from './ch03';
import ch04 from './ch04';
import ch05 from './ch05';
import ch06 from './ch06';
import { glossary as glossaryEntries } from './glossary';
import { quiz as quizQuestions } from './quiz';
import { sources as sourceRefs } from './sources';

/** All chapters, in reading order (00 → 06). */
export const chapters: ChapterCopy[] = [ch00, ch01, ch02, ch03, ch04, ch05, ch06];

export const glossary: GlossaryEntry[] = glossaryEntries;
export const quiz: QuizQuestion[] = quizQuestions;
export const sources: SourceRef[] = sourceRefs;

export function getChapter(id: ChapterId | string): ChapterCopy | undefined {
  return chapters.find((chapter) => chapter.id === id);
}

export type { ChapterCopy, ChapterId, GlossaryEntry, QuizQuestion, SourceRef } from './types';
