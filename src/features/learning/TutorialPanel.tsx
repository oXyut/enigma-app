import { useMemo, useState } from 'react'

import { TUTORIAL_STEPS, type TutorialId, type TutorialStep } from '../../content'
import './learning.css'

export interface TutorialPanelProps {
  readonly steps?: readonly TutorialStep[]
  readonly completedIds?: readonly TutorialId[]
  readonly onComplete?: (id: TutorialId) => void
  readonly onRequestExperiment?: () => void
}

export function TutorialPanel({
  steps = TUTORIAL_STEPS,
  completedIds = [],
  onComplete,
  onRequestExperiment,
}: TutorialPanelProps) {
  const initialIndex = Math.max(0, steps.findIndex((step) => !completedIds.includes(step.id)))
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const completedSet = useMemo(() => new Set(completedIds), [completedIds])
  const activeStep = steps[activeIndex]

  if (!activeStep) {
    return <section className="learning-panel"><p>表示できるチュートリアルがありません。</p></section>
  }

  const selectStep = (index: number) => {
    if (index >= 0 && index < steps.length) setActiveIndex(index)
  }

  const markComplete = () => {
    onComplete?.(activeStep.id)
    if (activeIndex < steps.length - 1) setActiveIndex(activeIndex + 1)
  }

  return (
    <section className="learning-panel" aria-labelledby="tutorial-heading">
      <header className="learning-panel__header">
        <div>
          <p className="learning-kicker">GUIDED COURSE / {activeStep.order.toString().padStart(2, '0')}</p>
          <h2 id="tutorial-heading">Enigmaの仕組みを追う</h2>
        </div>
        <p className="learning-progress" aria-label={`${completedSet.size} / ${steps.length} 完了`}>
          {completedSet.size} / {steps.length} COMPLETE
        </p>
      </header>

      <nav aria-label="チュートリアルの段階">
        <ol className="learning-step-list">
          {steps.map((step, index) => (
            <li key={step.id}>
              <button
                type="button"
                className={index === activeIndex ? 'learning-step is-active' : 'learning-step'}
                aria-current={index === activeIndex ? 'step' : undefined}
                onClick={() => selectStep(index)}
              >
                <span>{step.order.toString().padStart(2, '0')}</span>
                <strong>{step.shortTitle}</strong>
                <small>{completedSet.has(step.id) ? '完了' : '未完了'}</small>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <article className="learning-lesson" aria-live="polite" aria-atomic="true">
        <p className="learning-kicker">STEP {activeStep.order.toString().padStart(2, '0')}</p>
        <h3>{activeStep.title}</h3>
        <p className="learning-lesson__summary">{activeStep.summary}</p>

        <div className="learning-lesson__sections">
          {activeStep.sections.map((section) => (
            <section key={section.heading}>
              <h4>{section.heading}</h4>
              <p>{section.body}</p>
              {section.terms && (
                <dl className="learning-terms">
                  {section.terms.map(({ term, definition }) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>{definition}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          ))}
        </div>

        <aside className="learning-checkpoint" aria-label="この段階の確認項目">
          <strong>CHECKPOINT</strong>
          <p>{activeStep.checkpoint}</p>
        </aside>

        <div className="learning-actions">
          <button type="button" onClick={() => selectStep(activeIndex - 1)} disabled={activeIndex === 0}>
            前の段階
          </button>
          {activeStep.id === 'free-experiment' && onRequestExperiment && (
            <button type="button" onClick={onRequestExperiment}>実験台を開く</button>
          )}
          <button
            type="button"
            className="learning-actions__primary"
            onClick={markComplete}
            disabled={completedSet.has(activeStep.id)}
          >
            {completedSet.has(activeStep.id) ? '完了済み' : '理解した・次へ'}
          </button>
          <button
            type="button"
            onClick={() => selectStep(activeIndex + 1)}
            disabled={activeIndex === steps.length - 1}
          >
            次の段階
          </button>
        </div>
      </article>
    </section>
  )
}
