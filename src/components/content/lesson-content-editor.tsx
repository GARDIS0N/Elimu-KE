'use client'

import { ArrowDown, ArrowUp, Lightbulb, ListChecks, Plus, Trash2 } from 'lucide-react'
import { Button, Field, Input, Select, Textarea } from '@/components/ui'
import {
  OPTION_LETTERS,
  newExampleDraft,
  newPracticeDraft,
  newQuizQuestionDraft,
  newSectionDraft,
  type LessonDraft,
  type LessonExampleDraft,
  type LessonPracticeDraft,
  type LessonQuizDraft,
  type LessonSectionDraft,
} from './lesson-draft'
import { cn } from '@/lib/utils'

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= items.length) return items
  const next = items.slice()
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

function ItemActions({
  index,
  total,
  onMove,
  onRemove,
  label,
}: {
  index: number
  total: number
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
  label: string
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        aria-label={`Move ${label} up`}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:text-fg disabled:opacity-40"
      >
        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        aria-label={`Move ${label} down`}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:text-fg disabled:opacity-40"
      >
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/30"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}

function RepeatableCard({
  badge,
  title,
  children,
  className,
}: {
  badge: string
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl border border-line bg-surface-2/40 p-3.5 sm:p-4', className)}>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-forest-100 px-1.5 text-[11px] font-bold text-forest-800 dark:bg-forest-900/60 dark:text-forest-100">
          {badge}
        </span>
        <p className="text-sm font-bold text-fg">{title}</p>
      </div>
      {children}
    </div>
  )
}

/**
 * Controlled editor for a full CBC lesson: introduction, objectives,
 * explanations, worked examples, real-life applications, activities, practice
 * questions, multiple-choice quiz questions and summary.
 */
export function LessonContentEditor({
  value,
  onChange,
  idPrefix = 'lesson',
  compact = false,
}: {
  value: LessonDraft
  onChange: (next: LessonDraft) => void
  idPrefix?: string
  compact?: boolean
}) {
  function patch(partial: Partial<LessonDraft>) {
    onChange({ ...value, ...partial })
  }

  function updateSection(index: number, partial: Partial<LessonSectionDraft>) {
    patch({ sections: value.sections.map((item, i) => (i === index ? { ...item, ...partial } : item)) })
  }

  function updateExample(index: number, partial: Partial<LessonExampleDraft>) {
    patch({ examples: value.examples.map((item, i) => (i === index ? { ...item, ...partial } : item)) })
  }

  function updatePractice(index: number, partial: Partial<LessonPracticeDraft>) {
    patch({ practiceQuestions: value.practiceQuestions.map((item, i) => (i === index ? { ...item, ...partial } : item)) })
  }

  function updateQuiz(index: number, partial: Partial<LessonQuizDraft>) {
    patch({ quizQuestions: value.quizQuestions.map((item, i) => (i === index ? { ...item, ...partial } : item)) })
  }

  function updateQuizOption(index: number, optionIndex: number, text: string) {
    const current = value.quizQuestions[index]
    if (!current) return
    const options = current.options.slice() as [string, string, string, string]
    options[optionIndex] = text
    updateQuiz(index, { options })
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <Field
          label="Lesson introduction"
          htmlFor={`${idPrefix}-intro`}
          hint="1–2 short paragraphs that hook the learner and link to what they already know."
        >
          <Textarea
            id={`${idPrefix}-intro`}
            value={value.introduction}
            onChange={(event) => patch({ introduction: event.target.value })}
            placeholder="Start with a question, a story or a familiar Kenyan situation…"
            className="min-h-[90px]"
            maxLength={2000}
          />
        </Field>

        <Field
          label="Learning objectives"
          htmlFor={`${idPrefix}-objectives`}
          hint="One objective per line. Example: By the end of the lesson, the learner should be able to identify equivalent fractions."
        >
          <Textarea
            id={`${idPrefix}-objectives`}
            value={value.objectives}
            onChange={(event) => patch({ objectives: event.target.value })}
            placeholder={'By the end of the lesson, the learner should be able to…\n…'}
            className="min-h-[90px]"
          />
        </Field>
      </div>

      {/* Explanations */}
      <section aria-label="Explanations">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <Lightbulb className="h-4.5 w-4.5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Detailed explanations
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Each section has a heading and text. Leave a blank line between paragraphs. Start a line with “- ” to make a bullet list.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => patch({ sections: [...value.sections, newSectionDraft()] })}
          >
            Add explanation section
          </Button>
        </div>
        <div className="mt-3 space-y-3">
          {value.sections.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-3.5 py-3 text-sm text-muted">
              No explanation sections yet. Add at least one to explain the main ideas.
            </p>
          ) : null}
          {value.sections.map((section, index) => (
            <RepeatableCard key={section.key} badge={`S${index + 1}`} title={section.heading.trim() || `Explanation section ${index + 1}`}>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${idPrefix}-sec-${index}-heading`} className="sr-only">
                    Explanation section {index + 1} heading
                  </label>
                  <Input
                    id={`${idPrefix}-sec-${index}-heading`}
                    value={section.heading}
                    onChange={(event) => updateSection(index, { heading: event.target.value })}
                    placeholder="Section heading, e.g. What is a fraction?"
                    maxLength={140}
                  />
                </div>
                <ItemActions
                  index={index}
                  total={value.sections.length}
                  label={`explanation section ${index + 1}`}
                  onMove={(direction) => patch({ sections: moveItem(value.sections, index, direction) })}
                  onRemove={() => patch({ sections: value.sections.filter((_, i) => i !== index) })}
                />
              </div>
              <label htmlFor={`${idPrefix}-sec-${index}-text`} className="sr-only">
                Explanation section {index + 1} text
              </label>
              <Textarea
                id={`${idPrefix}-sec-${index}-text`}
                value={section.text}
                onChange={(event) => updateSection(index, { text: event.target.value })}
                placeholder={'Write the explanation here…\n\n- First bullet point\n- Second bullet point'}
                className={compact ? 'min-h-[130px]' : 'min-h-[170px]'}
              />
            </RepeatableCard>
          ))}
        </div>
      </section>

      {/* Examples */}
      <section aria-label="Worked examples">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-fg">Worked examples</h3>
            <p className="mt-0.5 text-xs text-muted">A problem, step-by-step working and (optionally) the final answer.</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => patch({ examples: [...value.examples, newExampleDraft()] })}
          >
            Add worked example
          </Button>
        </div>
        <div className="mt-3 space-y-3">
          {value.examples.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-3.5 py-3 text-sm text-muted">
              Optional. Worked examples help learners follow each step.
            </p>
          ) : null}
          {value.examples.map((example, index) => (
            <RepeatableCard key={example.key} badge={`E${index + 1}`} title={`Worked example ${index + 1}`}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <Field label="Question / problem" htmlFor={`${idPrefix}-ex-${index}-prompt`}>
                    <Input
                      id={`${idPrefix}-ex-${index}-prompt`}
                      value={example.prompt}
                      onChange={(event) => updateExample(index, { prompt: event.target.value })}
                      placeholder="e.g. Simplify 12/18"
                      maxLength={800}
                    />
                  </Field>
                </div>
                <div className="pt-7">
                  <ItemActions
                    index={index}
                    total={value.examples.length}
                    label={`worked example ${index + 1}`}
                    onMove={(direction) => patch({ examples: moveItem(value.examples, index, direction) })}
                    onRemove={() => patch({ examples: value.examples.filter((_, i) => i !== index) })}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Steps" htmlFor={`${idPrefix}-ex-${index}-steps`} hint="One step per line.">
                  <Textarea
                    id={`${idPrefix}-ex-${index}-steps`}
                    value={example.steps}
                    onChange={(event) => updateExample(index, { steps: event.target.value })}
                    placeholder={'Find the highest common factor of 12 and 18.\nDivide both numbers by 6.'}
                    className="min-h-[90px]"
                  />
                </Field>
                <Field label="Final answer (optional)" htmlFor={`${idPrefix}-ex-${index}-answer`}>
                  <Input
                    id={`${idPrefix}-ex-${index}-answer`}
                    value={example.answer}
                    onChange={(event) => updateExample(index, { answer: event.target.value })}
                    placeholder="e.g. 2/3"
                    maxLength={400}
                  />
                </Field>
              </div>
            </RepeatableCard>
          ))}
        </div>
      </section>

      {/* Real-life & activities */}
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Real-life applications"
          htmlFor={`${idPrefix}-reallife`}
          hint="One per line. Connect the idea to everyday Kenyan life."
        >
          <Textarea
            id={`${idPrefix}-reallife`}
            value={value.realLifeApplications}
            onChange={(event) => patch({ realLifeApplications: event.target.value })}
            placeholder={'Sharing a mandazi equally among friends\nReading fractions on a measuring jug'}
            className="min-h-[100px]"
          />
        </Field>
        <Field
          label="Learning activities"
          htmlFor={`${idPrefix}-activities`}
          hint="One per line. Individual, pair or group tasks a teacher can run in class."
        >
          <Textarea
            id={`${idPrefix}-activities`}
            value={value.activities}
            onChange={(event) => patch({ activities: event.target.value })}
            placeholder={'In pairs, fold a paper strip into equal parts and name each part.\nDraw three shapes and shade a given fraction of each.'}
            className="min-h-[100px]"
          />
        </Field>
      </div>

      {/* Practice questions */}
      <section aria-label="Practice questions">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-fg">Practice questions</h3>
            <p className="mt-0.5 text-xs text-muted">Open questions with model answers that learners can reveal after trying.</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => patch({ practiceQuestions: [...value.practiceQuestions, newPracticeDraft()] })}
          >
            Add practice question
          </Button>
        </div>
        <div className="mt-3 space-y-3">
          {value.practiceQuestions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-3.5 py-3 text-sm text-muted">
              Optional. Add a few questions so learners can check their understanding.
            </p>
          ) : null}
          {value.practiceQuestions.map((question, index) => (
            <RepeatableCard key={question.key} badge={`P${index + 1}`} title={`Practice question ${index + 1}`}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <Field label="Question" htmlFor={`${idPrefix}-pq-${index}-prompt`}>
                    <Input
                      id={`${idPrefix}-pq-${index}-prompt`}
                      value={question.prompt}
                      onChange={(event) => updatePractice(index, { prompt: event.target.value })}
                      placeholder="Ask a clear question…"
                      maxLength={600}
                    />
                  </Field>
                </div>
                <div className="pt-7">
                  <ItemActions
                    index={index}
                    total={value.practiceQuestions.length}
                    label={`practice question ${index + 1}`}
                    onMove={(direction) => patch({ practiceQuestions: moveItem(value.practiceQuestions, index, direction) })}
                    onRemove={() => patch({ practiceQuestions: value.practiceQuestions.filter((_, i) => i !== index) })}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Model answer" htmlFor={`${idPrefix}-pq-${index}-answer`}>
                  <Textarea
                    id={`${idPrefix}-pq-${index}-answer`}
                    value={question.answer}
                    onChange={(event) => updatePractice(index, { answer: event.target.value })}
                    placeholder="The answer learners should reach…"
                    className="min-h-[80px]"
                  />
                </Field>
                <Field label="Explanation (optional)" htmlFor={`${idPrefix}-pq-${index}-explain`}>
                  <Textarea
                    id={`${idPrefix}-pq-${index}-explain`}
                    value={question.explanation}
                    onChange={(event) => updatePractice(index, { explanation: event.target.value })}
                    placeholder="Why is this the answer?"
                    className="min-h-[80px]"
                  />
                </Field>
              </div>
            </RepeatableCard>
          ))}
        </div>
      </section>

      {/* Quiz questions */}
      <section aria-label="Quick quiz questions">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <ListChecks className="h-4.5 w-4.5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Quick quiz questions
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Multiple choice with exactly four options. Learners check their own answers on the resource page; these are not recorded as formal quiz attempts.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => patch({ quizQuestions: [...value.quizQuestions, newQuizQuestionDraft()] })}
          >
            Add quiz question
          </Button>
        </div>
        <div className="mt-3 space-y-3">
          {value.quizQuestions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-3.5 py-3 text-sm text-muted">
              Optional. Add multiple-choice questions with one correct answer.
            </p>
          ) : null}
          {value.quizQuestions.map((question, index) => (
            <RepeatableCard key={question.key} badge={`Q${index + 1}`} title={`Quiz question ${index + 1}`}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <Field label="Question" htmlFor={`${idPrefix}-qz-${index}-prompt`}>
                    <Input
                      id={`${idPrefix}-qz-${index}-prompt`}
                      value={question.prompt}
                      onChange={(event) => updateQuiz(index, { prompt: event.target.value })}
                      placeholder="Ask a multiple-choice question…"
                      maxLength={500}
                    />
                  </Field>
                </div>
                <div className="pt-7">
                  <ItemActions
                    index={index}
                    total={value.quizQuestions.length}
                    label={`quiz question ${index + 1}`}
                    onMove={(direction) => patch({ quizQuestions: moveItem(value.quizQuestions, index, direction) })}
                    onRemove={() => patch({ quizQuestions: value.quizQuestions.filter((_, i) => i !== index) })}
                  />
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => (
                  <div key={optionIndex} className="flex items-center gap-2">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                        question.correctIndex === optionIndex
                          ? 'bg-forest-600 text-white dark:bg-forest-500 dark:text-forest-950'
                          : 'bg-surface text-muted border border-line',
                      )}
                    >
                      {OPTION_LETTERS[optionIndex]}
                    </span>
                    <label htmlFor={`${idPrefix}-qz-${index}-opt-${optionIndex}`} className="sr-only">
                      Question {index + 1} option {OPTION_LETTERS[optionIndex]}
                    </label>
                    <Input
                      id={`${idPrefix}-qz-${index}-opt-${optionIndex}`}
                      value={option}
                      onChange={(event) => updateQuizOption(index, optionIndex, event.target.value)}
                      placeholder={`Option ${OPTION_LETTERS[optionIndex]}`}
                      maxLength={240}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[180px_1fr]">
                <Field label="Correct answer" htmlFor={`${idPrefix}-qz-${index}-correct`}>
                  <Select
                    id={`${idPrefix}-qz-${index}-correct`}
                    value={String(question.correctIndex)}
                    onChange={(event) => updateQuiz(index, { correctIndex: Number(event.target.value) })}
                  >
                    {OPTION_LETTERS.map((letter, optionIndex) => (
                      <option key={letter} value={optionIndex}>
                        Option {letter}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Explanation" htmlFor={`${idPrefix}-qz-${index}-explain`}>
                  <Input
                    id={`${idPrefix}-qz-${index}-explain`}
                    value={question.explanation}
                    onChange={(event) => updateQuiz(index, { explanation: event.target.value })}
                    placeholder="Explain why the correct answer is right…"
                    maxLength={600}
                  />
                </Field>
              </div>
            </RepeatableCard>
          ))}
        </div>
      </section>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Lesson summary" htmlFor={`${idPrefix}-summary`} hint="2–4 sentences recapping the main ideas.">
          <Textarea
            id={`${idPrefix}-summary`}
            value={value.summary}
            onChange={(event) => patch({ summary: event.target.value })}
            placeholder="In this lesson, we learned…"
            className="min-h-[100px]"
            maxLength={1500}
          />
        </Field>
        <Field label="Key points" htmlFor={`${idPrefix}-keypoints`} hint="One short takeaway per line.">
          <Textarea
            id={`${idPrefix}-keypoints`}
            value={value.keyPoints}
            onChange={(event) => patch({ keyPoints: event.target.value })}
            placeholder={'Key point one\nKey point two'}
            className="min-h-[100px]"
          />
        </Field>
      </div>
    </div>
  )
}
