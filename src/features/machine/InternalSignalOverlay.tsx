import type { EncodingResult, TraceDirection, TraceStep } from '../../domain/types'

interface InternalSignalOverlayProps {
  result: EncodingResult | null
  activeStepIndex: number
}

const directionText: Record<TraceDirection, string> = {
  none: '状態',
  forward: '往路 →',
  reverse: '← 復路',
}

const positionText = (step: TraceStep) => step.positions.map((position) => String.fromCharCode(65 + position)).join(' ')

export function InternalSignalOverlay({ result, activeStepIndex }: InternalSignalOverlayProps) {
  if (!result) {
    return (
      <aside className="machine-trace machine-trace--empty" aria-label="内部信号12工程">
        <p>1文字を入力すると、ここに12工程の信号経路が開きます。</p>
      </aside>
    )
  }

  const currentIndex = Math.min(Math.max(activeStepIndex, 0), result.trace.length - 1)
  return (
    <aside className="machine-trace" aria-labelledby="machine-trace-title">
      <div className="machine-trace__heading">
        <div>
          <span className="machine-kicker">INTERNAL SIGNAL PATH</span>
          <h3 id="machine-trace-title">電流の12工程</h3>
        </div>
        <output aria-live="polite">{currentIndex + 1} / {result.trace.length}</output>
      </div>
      <div className="machine-trace__legend" aria-label="信号方向の凡例">
        <span className="is-forward">往路 →</span><span className="is-reverse">← 復路</span><span className="is-state">状態</span>
      </div>
      <ol className="machine-trace__list">
        {result.trace.map((traceStep, index) => {
          const isActive = index === currentIndex
          return (
            <li className={`machine-trace__item machine-trace__item--${traceStep.direction}${isActive ? ' is-active' : ''}`} key={`${traceStep.phase}-${traceStep.component}-${index}`} aria-current={isActive ? 'step' : undefined}>
              <span className="machine-trace__number">{String(index + 1).padStart(2, '0')}</span>
              <div className="machine-trace__copy">
                <strong>{traceStep.label}</strong>
                <span>{traceStep.input} <i aria-hidden="true">→</i> {traceStep.output}</span>
                <small>{directionText[traceStep.direction]} ・ 窓 {positionText(traceStep)}</small>
              </div>
              {isActive && <span className="machine-trace__current">現在</span>}
            </li>
          )
        })}
      </ol>
      <p className="machine-trace__announce" aria-live="polite">
        現在の工程 {currentIndex + 1}、{result.trace[currentIndex]?.label}。{result.trace[currentIndex]?.input} から {result.trace[currentIndex]?.output}。{result.trace[currentIndex] ? directionText[result.trace[currentIndex]!.direction] : ''}。
      </p>
    </aside>
  )
}
