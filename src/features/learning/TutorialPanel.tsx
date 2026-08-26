import { useMemo, useState } from 'react'

import { TUTORIAL_STEPS, type TutorialId, type TutorialStep } from '../../content'
import './learning.css'

type MachinePartId = 'plugboard' | 'rotor' | 'reflector' | 'lampboard'

interface MachinePart {
  readonly id: MachinePartId
  readonly label: string
  readonly englishLabel: string
  readonly position: string
  readonly role: string
}

const MACHINE_PARTS: readonly MachinePart[] = [
  { id: 'plugboard', label: 'プラグボード', englishLabel: 'PLUGBOARD', position: '前面左 / 入力側', role: '入力文字を相互交換する配線盤' },
  { id: 'rotor', label: 'ローター', englishLabel: 'ROTOR BANK', position: '中央 / 左・中・右', role: '回転しながら信号を変換する3枚の部品' },
  { id: 'reflector', label: '反転ローター', englishLabel: 'REFLECTOR', position: '中央奥 / 反転部', role: '信号を折り返し、帰路へ送る固定部品' },
  { id: 'lampboard', label: 'ランプ盤', englishLabel: 'LAMPBOARD', position: '前面右 / 出力側', role: '出力文字を点灯して知らせる表示盤' },
] as const

const PART_BY_STEP: Record<TutorialId, MachinePartId> = {
  'parts-and-settings': 'plugboard',
  'single-letter-path': 'rotor',
  'reflector-and-return': 'reflector',
  'rotor-stepping': 'rotor',
  reciprocity: 'reflector',
  'free-experiment': 'lampboard',
}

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
  const [selectedPart, setSelectedPart] = useState<MachinePartId>(
    PART_BY_STEP[steps[initialIndex]?.id ?? 'parts-and-settings'],
  )
  const completedSet = useMemo(() => new Set(completedIds), [completedIds])
  const activeStep = steps[activeIndex]
  const activePart = MACHINE_PARTS.find((part) => part.id === selectedPart) ?? MACHINE_PARTS[0]!

  if (!activeStep) {
    return <section className="learning-panel"><p>表示できるチュートリアルがありません。</p></section>
  }

  const selectStep = (index: number) => {
    if (index >= 0 && index < steps.length) {
      setActiveIndex(index)
      const nextStep = steps[index]
      if (nextStep) setSelectedPart(PART_BY_STEP[nextStep.id])
    }
  }

  const markComplete = () => {
    onComplete?.(activeStep.id)
    if (activeIndex < steps.length - 1) selectStep(activeIndex + 1)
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
                <span className="learning-step__number">{step.order.toString().padStart(2, '0')}</span>
                <strong>{step.shortTitle}</strong>
                <small className="learning-step__location">{MACHINE_PARTS.find((part) => part.id === PART_BY_STEP[step.id])?.label}</small>
                <small>{completedSet.has(step.id) ? '完了' : '未完了'}</small>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="learning-machine" aria-labelledby="learning-machine-heading">
        <div className="learning-machine__intro">
          <div>
            <p className="learning-kicker">MACHINE MAP / PART LOCATION</p>
            <h3 id="learning-machine-heading">模型で部品の位置を確かめる</h3>
          </div>
          <p>部品名を選ぶと、整備図の該当箇所と役割が強調されます。</p>
        </div>

        <div className="learning-machine__diagram" role="group" aria-label="Enigmaの部品配置図">
          <div className="learning-machine__rail learning-machine__rail--forward"><span>往路 / 右 → 中 → 左</span></div>
          <div className="learning-machine__rail learning-machine__rail--return"><span>帰路 / 左 → 中 → 右</span></div>
          <div className="learning-machine__parts">
            {MACHINE_PARTS.map((part) => (
              <button
                key={part.id}
                type="button"
                className={selectedPart === part.id ? 'learning-machine__part is-active' : 'learning-machine__part'}
                aria-pressed={selectedPart === part.id}
                aria-label={`${part.label}（${part.position}）を模型で表示`}
                onClick={() => setSelectedPart(part.id)}
              >
                <span className="learning-machine__part-code">{part.englishLabel}</span>
                <strong>{part.label}</strong>
                <small>{part.position}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="learning-machine__annotation" role="status" aria-live="polite">
          <div><span className="learning-machine__annotation-label">現在の注目部品</span><strong>{activePart.label}</strong></div>
          <div><span className="learning-machine__annotation-label">位置</span><strong>{activePart.position}</strong></div>
          <p>{activePart.role}</p>
        </div>
      </div>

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
                    <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>
                  ))}
                </dl>
              )}
            </section>
          ))}
        </div>

        {activeStep.id === 'rotor-stepping' && (
          <aside className="learning-demonstration" aria-label="ダブルステップの窓変化">
            <div className="learning-demonstration__heading">
              <p className="learning-kicker">WINDOW REGISTER / DOUBLE STEP</p>
              <h4>2回の入力で窓がどう動くか</h4>
              <p>右ローターの繰り上がりに続き、中ローター自身も進むため、窓は次の列になります。</p>
            </div>
            <ol className="learning-window-sequence">
              <li><span>開始時</span><strong>ADV</strong><small>初期位置</small></li>
              <li><span>1回目の入力後</span><strong>AEW</strong><small>右が進み、中を送る</small></li>
              <li><span>2回目の入力後</span><strong>BFX</strong><small>左と中が同時に進む</small></li>
            </ol>
          </aside>
        )}

        {activeStep.id === 'reciprocity' && (
          <aside className="learning-demonstration learning-demonstration--reciprocity" aria-label="相反性の操作手順">
            <div className="learning-demonstration__heading">
              <p className="learning-kicker">FIELD CHECK / RECIPROCITY</p>
              <h4>同じ初期設定へ戻し、出力列を再入力する</h4>
            </div>
            <div className="learning-reciprocity-flow" aria-label="相反性の確認手順">
              <span>同じ初期設定</span><i aria-hidden="true">→</i><span>出力列を再入力</span><i aria-hidden="true">→</i><strong>元の入力列</strong>
            </div>
            <p>開始位置を戻さず続けるのではなく、最初のキーを押す前の設定と位置を復元してから列全体を処理します。</p>
          </aside>
        )}

        <aside className="learning-checkpoint" aria-label="この段階の確認項目">
          <strong>CHECKPOINT</strong>
          <p>{activeStep.checkpoint}</p>
        </aside>

        <div className="learning-actions">
          <button type="button" onClick={() => selectStep(activeIndex - 1)} disabled={activeIndex === 0}>前の段階</button>
          {activeStep.id === 'free-experiment' && onRequestExperiment && (
            <button type="button" className="learning-actions__experiment" onClick={onRequestExperiment}>実験台を開く</button>
          )}
          <button
            type="button"
            className="learning-actions__primary"
            onClick={markComplete}
            disabled={completedSet.has(activeStep.id)}
          >
            {completedSet.has(activeStep.id) ? '完了済み' : '理解した・次へ'}
          </button>
          <button type="button" onClick={() => selectStep(activeIndex + 1)} disabled={activeIndex === steps.length - 1}>次の段階</button>
        </div>
      </article>
    </section>
  )
}
