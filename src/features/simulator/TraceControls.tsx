export type PlaybackSpeed = 0.5 | 1 | 2

export interface TraceControlsProps {
  activeStepIndex: number
  totalSteps: number
  isPlaying: boolean
  speed: PlaybackSpeed
  onPrevious: () => void
  onNext: () => void
  onTogglePlay: () => void
  onComplete: () => void
  onSpeedChange: (speed: PlaybackSpeed) => void
  disabled?: boolean
}

const SPEEDS: readonly PlaybackSpeed[] = [0.5, 1, 2]

export function TraceControls({
  activeStepIndex,
  totalSteps,
  isPlaying,
  speed,
  onPrevious,
  onNext,
  onTogglePlay,
  onComplete,
  onSpeedChange,
  disabled = false,
}: TraceControlsProps) {
  const hasSteps = totalSteps > 0
  const atStart = activeStepIndex <= 0
  const atEnd = !hasSteps || activeStepIndex >= totalSteps - 1

  return (
    <section className="sim-trace-controls" aria-label="信号経路の再生操作">
      <div className="sim-trace-controls__transport">
        <button type="button" onClick={onPrevious} disabled={disabled || !hasSteps || atStart} aria-label="前の工程へ戻る">
          <span aria-hidden="true">←</span> 戻る
        </button>
        <button type="button" onClick={onTogglePlay} disabled={disabled || !hasSteps || atEnd} aria-pressed={isPlaying}>
          <span aria-hidden="true">{isPlaying ? 'Ⅱ' : '▶'}</span> {isPlaying ? '一時停止' : '自動再生'}
        </button>
        <button type="button" onClick={onNext} disabled={disabled || !hasSteps || atEnd} aria-label="次の工程へ進む">
          前へ <span aria-hidden="true">→</span>
        </button>
        <button type="button" onClick={onComplete} disabled={disabled || !hasSteps || atEnd}>一括完了</button>
      </div>
      <fieldset className="sim-speed-control" disabled={disabled || !hasSteps}>
        <legend>再生速度</legend>
        {SPEEDS.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="trace-playback-speed"
              value={value}
              checked={speed === value}
              onChange={() => onSpeedChange(value)}
            />
            <span>{value}倍</span>
          </label>
        ))}
      </fieldset>
      <output aria-live="polite" className="sim-trace-controls__status">
        {hasSteps ? `${Math.min(activeStepIndex + 1, totalSteps)} / ${totalSteps} 工程` : '入力待ち'}
      </output>
    </section>
  )
}
