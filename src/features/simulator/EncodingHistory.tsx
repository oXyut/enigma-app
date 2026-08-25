import type { EncodingResult } from '../../domain/types'

export interface EncodingHistoryProps {
  entries: readonly EncodingResult[]
  activeIndex?: number | null
  onSelect: (index: number) => void
  onUndo?: () => void
}

const stateLabel = (result: EncodingResult) => result.previousState.positions
  .map((position) => String.fromCharCode(65 + position))
  .join('')

export function EncodingHistory({ entries, activeIndex = null, onSelect, onUndo }: EncodingHistoryProps) {
  return (
    <section className="sim-history" aria-labelledby="sim-history-title">
      <div className="sim-history__header">
        <div>
          <p className="sim-kicker">SIGNAL LOG</p>
          <h2 id="sim-history-title">入力履歴</h2>
        </div>
        {onUndo && (
          <button type="button" onClick={onUndo} disabled={entries.length === 0}>
            最後の文字を取り消す
          </button>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="sim-history__empty">まだ文字は処理されていません。</p>
      ) : (
        <ol className="sim-history__list">
          {entries.map((entry, index) => (
            <li key={`${index}-${entry.input}-${entry.output}`}>
              <button
                type="button"
                className={activeIndex === index ? 'is-active' : undefined}
                onClick={() => onSelect(index)}
                aria-current={activeIndex === index ? 'true' : undefined}
                aria-label={`${index + 1}文字目、${entry.input} から ${entry.output}、処理前ローター位置 ${stateLabel(entry)}を再生`}
              >
                <span className="sim-history__index">{String(index + 1).padStart(2, '0')}</span>
                <strong>{entry.input}<span aria-hidden="true">→</span>{entry.output}</strong>
                <span>{stateLabel(entry)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
