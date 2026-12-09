import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import type { QuizQuestion } from '../../content/types';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';

export function QuizSection({ questions }: { questions: QuizQuestion[] }) {
  const { pick, t } = useLocale();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(
    () => questions.filter((question) => answers[question.id] === question.answerId).length,
    [answers, questions],
  );

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="scroll-mt-24 border-t border-white/10">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-cyan uppercase">self-check</p>
        <h2 id="quiz-title" className="mt-3 text-3xl tracking-tight">
          {t('quiz')}
        </h2>

        <ol className="mt-8 space-y-8">
          {questions.map((question, index) => {
            const chosen = answers[question.id];
            const answered = submitted && chosen !== undefined;
            return (
              <li key={question.id}>
                <fieldset>
                  <legend className="text-[15px] leading-relaxed text-paper">
                    <span className="mr-2 font-mono text-xs text-copper">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {pick(question.prompt)}
                  </legend>
                  <div className="mt-3 grid gap-2">
                    {question.options.map((option) => {
                      const isChosen = chosen === option.id;
                      const isAnswer = option.id === question.answerId;
                      const tone = !answered
                        ? isChosen
                          ? 'border-cyan/60 bg-cyan/5'
                          : 'border-white/10 hover:border-white/25'
                        : isAnswer
                          ? 'border-emerald-400/50 bg-emerald-400/10'
                          : isChosen
                            ? 'border-copper/60 bg-copper/10'
                            : 'border-white/10 opacity-70';
                      return (
                        <label
                          key={option.id}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2 text-sm transition-colors',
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
                            className="mt-1 accent-copper"
                          />
                          <span className="text-paper-dim">{pick(option.label)}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                {answered ? (
                  <p
                    aria-live="polite"
                    className={cn(
                      'mt-3 rounded-md border-l-2 px-3 py-2 text-sm',
                      chosen === question.answerId
                        ? 'border-emerald-400/60 bg-emerald-400/5 text-paper-dim'
                        : 'border-copper/60 bg-copper/5 text-paper-dim',
                    )}
                  >
                    <strong className="mr-2 text-paper">
                      {chosen === question.answerId ? t('correct') : t('incorrect')}
                    </strong>
                    {pick(question.explain)}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          {submitted ? (
            <>
              <p className="font-mono text-sm text-paper" aria-live="polite">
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
