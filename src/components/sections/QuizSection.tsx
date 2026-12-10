import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import type { QuizQuestion } from '../../content/types';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';
import { keepNumberUnit } from '../../lib/typography';

export function QuizSection({ questions }: { questions: QuizQuestion[] }) {
  const { pick, t } = useLocale();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(
    () => questions.filter((question) => answers[question.id] === question.answerId).length,
    [answers, questions],
  );

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-page px-6 py-16">
        <p className="label-micro text-copper">{pick({ zh: '5 道题 · 即时反馈', en: 'five questions · instant feedback' })}</p>
        <h2 id="quiz-title" className="mt-3 text-chapter leading-[1.2] text-strong">
          {t('quiz')}
        </h2>

        <ol className="mt-10 max-w-measure space-y-10">
          {questions.map((question, index) => {
            const chosen = answers[question.id];
            const answered = submitted && chosen !== undefined;
            return (
              <li key={question.id}>
                <fieldset>
                  <legend className="text-[17.5px] leading-[1.75] text-strong">
                    <span className="mr-3 font-mono text-[13px] text-copper">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {keepNumberUnit(pick(question.prompt))}
                  </legend>
                  <div className="mt-4 grid gap-2">
                    {question.options.map((option) => {
                      const isChosen = chosen === option.id;
                      const isAnswer = option.id === question.answerId;
                      const tone = !answered
                        ? isChosen
                          ? 'border-teal/60 bg-teal/5'
                          : 'border-line bg-surface hover:border-line-strong'
                        : isAnswer
                          ? 'border-teal/50 bg-teal/10'
                          : isChosen
                            ? 'border-copper/60 bg-copper/10'
                            : 'border-line bg-surface opacity-70';
                      return (
                        <label
                          key={option.id}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-md border px-4 py-3 text-[16px] leading-[1.7] transition-colors',
                            tone,
                          )}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            value={option.id}
                            checked={isChosen ?? false}
                            disabled={submitted}
                            onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}
                            className="mt-1.5 accent-copper"
                          />
                          <span className="text-text">{keepNumberUnit(pick(option.label))}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                {answered ? (
                  <p
                    aria-live="polite"
                    className={cn(
                      'mt-3 rounded-md border-l-2 px-4 py-3 text-[15.5px] leading-[1.75]',
                      chosen === question.answerId
                        ? 'border-teal bg-teal/5 text-dim'
                        : 'border-copper bg-copper/5 text-dim',
                    )}
                  >
                    <strong className="mr-2 text-strong">
                      {chosen === question.answerId ? t('correct') : t('incorrect')}
                    </strong>
                    {keepNumberUnit(pick(question.explain))}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          {submitted ? (
            <>
              <p className="font-mono text-[15px] text-strong" aria-live="polite">
                {t('score')}: {score} / {questions.length}
              </p>
              <Button
                variant="ghost"
                onClick={() => {
                  setSubmitted(false);
                  setAnswers({});
                }}
              >
                {t('retryQuiz')}
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => setSubmitted(true)}
              disabled={Object.keys(answers).length !== questions.length}
            >
              {t('verify')}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
