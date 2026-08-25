import type { EncodingResult, TraceDirection, TraceStep } from '../../domain/types'

export interface SignalDiagramProps {
  result: EncodingResult | null
  activeStepIndex: number
  className?: string
}

const directionLabel: Record<TraceDirection, string> = {
  none: '機械状態',
  forward: '往路（キーから反転ローターへ）',
  reverse: '復路（反転ローターからランプへ）',
}

function positionLabel(step: TraceStep): string {
  return step.positions.map((position) => String.fromCharCode(65 + position)).join(' ')
}

export function SignalDiagram({ result, activeStepIndex, className = '' }: SignalDiagramProps) {
  if (!result) {
    return (
      <section className={`sim-signal-diagram sim-signal-diagram--empty ${className}`.trim()} aria-label="信号経路">
        <p>文字を入力すると、電流が通った接点を工程ごとに表示します。</p>
      </section>
    )
  }

  const visibleEnd = Math.min(Math.max(activeStepIndex, 0), result.trace.length - 1)
  const visibleTrace = result.trace.slice(0, visibleEnd + 1)
  const diagramWidth = Math.max(result.trace.length * 154, 760)

  return (
    <figure className={`sim-signal-diagram ${className}`.trim()} aria-labelledby="signal-diagram-caption">
      <figcaption id="signal-diagram-caption" className="sim-signal-diagram__caption">
        <span>信号経路</span>
        <strong>{result.input} → {visibleTrace.at(-1)?.output ?? result.input}</strong>
        <span>工程 {visibleEnd + 1} / {result.trace.length}</span>
      </figcaption>

      <div className="sim-signal-diagram__legend" aria-label="線種の凡例">
        <span><i className="sim-legend-line sim-legend-line--forward" aria-hidden="true" />往路・実線 →</span>
        <span><i className="sim-legend-line sim-legend-line--reverse" aria-hidden="true" />復路・破線 ←</span>
        <span><i className="sim-legend-line sim-legend-line--none" aria-hidden="true" />状態変化・点線</span>
      </div>

      <svg
        className="sim-signal-diagram__svg"
        viewBox={`0 0 ${diagramWidth} 240`}
        width={diagramWidth}
        height="240"
        role="img"
        aria-label={`${result.input} を入力した信号経路。現在は ${visibleTrace.at(-1)?.label ?? '入力'}。`}
      >
        <defs>
          <marker id="sim-arrow-forward" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L8,4 L0,8 Z" className="sim-arrow sim-arrow--forward" />
          </marker>
          <marker id="sim-arrow-reverse" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M8,0 L0,4 L8,8 Z" className="sim-arrow sim-arrow--reverse" />
          </marker>
        </defs>

        {result.trace.slice(0, -1).map((step, index) => {
          const next = result.trace[index + 1]
          if (!next) return null
          const isVisible = index < visibleEnd
          const direction = next.direction === 'none' ? step.direction : next.direction
          return (
            <line
              key={`line-${index}-${next.component}`}
              x1={index * 154 + 128}
              x2={(index + 1) * 154 + 18}
              y1="116"
              y2="116"
              className={`sim-signal-line sim-signal-line--${direction}${isVisible ? ' is-visible' : ''}`}
              markerEnd={direction === 'forward' ? 'url(#sim-arrow-forward)' : undefined}
              markerStart={direction === 'reverse' ? 'url(#sim-arrow-reverse)' : undefined}
              aria-hidden="true"
            />
          )
        })}

        {result.trace.map((step, index) => {
          const isVisible = index <= visibleEnd
          const isActive = index === visibleEnd
          const x = index * 154 + 18
          return (
            <g
              key={`${step.phase}-${step.component}-${index}`}
              className={`sim-signal-node sim-signal-node--${step.direction}${isVisible ? ' is-visible' : ''}${isActive ? ' is-active' : ''}`}
              role="listitem"
              aria-label={`${index + 1}. ${step.label}。${step.input} から ${step.output}。${directionLabel[step.direction]}。ローター位置 ${positionLabel(step)}`}
            >
              <rect x={x} y="60" width="110" height="112" rx="3" />
              <text x={x + 10} y="82" className="sim-signal-node__index">{String(index + 1).padStart(2, '0')}</text>
              <text x={x + 55} y="107" textAnchor="middle" className="sim-signal-node__component">{step.component}</text>
              <text x={x + 55} y="140" textAnchor="middle" className="sim-signal-node__value">{step.input}›{step.output}</text>
              <text x={x + 55} y="159" textAnchor="middle" className="sim-signal-node__position">{positionLabel(step)}</text>
              <text x={x + 55} y="196" textAnchor="middle" className="sim-signal-node__direction">
                {step.direction === 'forward' ? '往路 →' : step.direction === 'reverse' ? '← 復路' : '状態'}
              </text>
              {isActive && <circle cx={x + 100} cy="70" r="5" className="sim-signal-node__active-dot" />}
            </g>
          )
        })}
      </svg>

      <ol className="sim-sr-only" aria-label="信号経路の読み上げ用工程一覧">
        {visibleTrace.map((step, index) => (
          <li key={`accessible-${step.phase}-${index}`}>
            {index + 1}. {step.label}。{step.input}から{step.output}。
            {directionLabel[step.direction]}。ローター位置{positionLabel(step)}。
          </li>
        ))}
      </ol>

      <ol className="sim-signal-diagram__mobile-list" aria-label="信号経路の工程一覧">
        {visibleTrace.map((step, index) => (
          <li key={`${step.phase}-${step.component}-${index}`} className={index === visibleEnd ? 'is-active' : undefined} aria-current={index === visibleEnd ? 'step' : undefined}>
            <span className={`sim-mobile-direction sim-mobile-direction--${step.direction}`}>
              {step.direction === 'forward' ? '往路 →' : step.direction === 'reverse' ? '← 復路' : '状態'}
            </span>
            <strong>{step.component}</strong>
            <span>{step.input} → {step.output}</span>
            <small>{step.label} / {positionLabel(step)}</small>
          </li>
        ))}
      </ol>

      <p className="sim-sr-only" aria-live="polite">
        工程 {visibleEnd + 1}、{visibleTrace.at(-1)?.label}。{visibleTrace.at(-1)?.input} から {visibleTrace.at(-1)?.output}。
        {visibleTrace.at(-1) ? directionLabel[visibleTrace.at(-1)!.direction] : ''}。ローター位置{visibleTrace.at(-1) ? positionLabel(visibleTrace.at(-1)!) : ''}。
      </p>
    </figure>
  )
}
