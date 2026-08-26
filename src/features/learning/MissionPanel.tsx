import { useMemo, useState, type FormEvent } from 'react'

import {
  DECRYPTION_MISSIONS,
  isCorrectMissionAnswer,
  type DecryptionMission,
  type MissionId,
} from '../../content'
import type { MachineConfig } from '../../domain/types'
import './learning.css'

export interface MissionPanelProps {
  readonly missions?: readonly DecryptionMission[]
  readonly completedIds?: readonly MissionId[]
  readonly onComplete?: (id: MissionId) => void
  readonly onLoadConfig?: (config: MachineConfig) => void
}

const letter = (position: number): string => String.fromCharCode(65 + position)
const positionText = (positions: readonly [number, number, number]): string =>
  positions.map(letter).join('')
const plugboardText = (pairs: MachineConfig['plugboardPairs']): string =>
  pairs.length === 0 ? '接続なし' : pairs.map((pair) => pair.join('')).join(' ')

export function MissionPanel({
  missions = DECRYPTION_MISSIONS,
  completedIds,
  onComplete,
  onLoadConfig,
}: MissionPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [revealedHints, setRevealedHints] = useState(0)
  const [solvedHere, setSolvedHere] = useState<readonly MissionId[]>([])
  const completedSet = useMemo(
    () => new Set(completedIds === undefined ? solvedHere : completedIds),
    [completedIds, solvedHere],
  )
  const mission = missions[activeIndex]

  if (!mission) {
    return <section className="learning-panel"><p>表示できるミッションがありません。</p></section>
  }

  const solved = completedSet.has(mission.id)
  const selectMission = (index: number) => {
    setActiveIndex(index)
    setAnswer('')
    setFeedback('')
    setRevealedHints(0)
  }

  const submitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!/^[A-Za-z\s]+$/.test(answer)) {
      setFeedback('回答には英字A〜Zだけを入力してください。空白は無視されます。')
      return
    }

    if (!isCorrectMissionAnswer(mission, answer)) {
      setFeedback('まだ一致していません。設定を初期位置へ戻し、入力列を先頭から処理してください。')
      return
    }

    setFeedback(`正解です。暗号文は ${mission.expectedPlaintext} へ復号されました。`)
    setSolvedHere((current) => current.includes(mission.id) ? current : [...current, mission.id])
    onComplete?.(mission.id)
  }

  return (
    <section className="learning-panel mission-panel" aria-labelledby="mission-heading">
      <header className="learning-panel__header">
        <div>
          <p className="learning-kicker">DECRYPTION MISSIONS</p>
          <h2 id="mission-heading">設定を合わせて復号する</h2>
        </div>
        <p className="learning-progress">{completedSet.size} / {missions.length} CLEARED</p>
      </header>

      <div className="mission-layout">
        <nav aria-label="復号ミッション一覧">
          <ol className="mission-list">
            {missions.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={activeIndex === index ? 'mission-selector is-active' : 'mission-selector'}
                  aria-current={activeIndex === index ? 'step' : undefined}
                  onClick={() => selectMission(index)}
                >
                  <span>LEVEL {item.level}</span>
                  <strong>{item.title.replace(/^MISSION \d+ \/ /, '')}</strong>
                  <small>{completedSet.has(item.id) ? 'CLEAR' : 'OPEN'}</small>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <article className="mission-card" aria-live="polite">
          <p className="learning-kicker">LEVEL {mission.level}</p>
          <h3>{mission.title}</h3>
          <p>{mission.objective}</p>

          <div className="mission-cipher" aria-label={`入力列 ${mission.ciphertext.split('').join(' ')}`}>
            <div>
              <span>INPUT COLUMN / 入力列</span>
              <small>指定された列を機械へ入力</small>
            </div>
            <strong>{mission.ciphertext}</strong>
          </div>

          <div className="mission-machine-strip" aria-label="ミッション設定と機械部品の対応">
            <div className="mission-machine-strip__header">
              <p className="learning-kicker">SETUP CARD / MACHINE POSITIONS</p>
              <span>指定設定を部品へ取り付ける</span>
            </div>
            <div className="mission-machine-strip__parts">
              <div><span>INPUT / 入口</span><strong>プラグボード</strong><small>前面左</small></div>
              <div><span>ROTATION / 回転</span><strong>ローター</strong><small>中央・左 / 中 / 右</small></div>
              <div><span>RETURN / 反転</span><strong>反転ローター</strong><small>中央奥</small></div>
              <div><span>OUTPUT / 出口</span><strong>ランプ盤</strong><small>前面右</small></div>
            </div>
          </div>

          <dl className="mission-config" aria-label="使用する機械設定">
            <div><dt>ローター（左・中・右）</dt><dd>{mission.config.rotorIds.join(' · ')}</dd></div>
            <div><dt>反転ローター</dt><dd>{mission.config.reflectorId}</dd></div>
            <div><dt>リング設定</dt><dd>{positionText(mission.config.ringSettings)}</dd></div>
            <div><dt>初期位置</dt><dd>{positionText(mission.config.initialPositions)}</dd></div>
            <div><dt>プラグボード</dt><dd>{plugboardText(mission.config.plugboardPairs)}</dd></div>
          </dl>

          <p className="mission-focus"><strong>観察点：</strong>{mission.focus}</p>

          {onLoadConfig && (
            <button type="button" className="mission-load-button" onClick={() => onLoadConfig(mission.config)}>
              この設定を実験台に読み込む
            </button>
          )}

          <section className="mission-hints" aria-labelledby={`hints-${mission.id}`} aria-live="polite">
            <h4 id={`hints-${mission.id}`}>途中ヒント</h4>
            {mission.hints.slice(0, revealedHints).map((hint, index) => (
              <p key={hint}><span>HINT {index + 1}</span>{hint}</p>
            ))}
            {revealedHints < mission.hints.length && (
              <button type="button" onClick={() => setRevealedHints(revealedHints + 1)}>
                ヒントを1つ表示
              </button>
            )}
          </section>

          <form className="mission-answer" onSubmit={submitAnswer} noValidate>
            <label htmlFor={`mission-answer-${mission.id}`}>出力列を入力</label>
            <div>
              <input
                id={`mission-answer-${mission.id}`}
                value={answer}
                onChange={(event) => setAnswer(event.target.value.toUpperCase())}
                autoComplete="off"
                inputMode="text"
                aria-label="復号した平文"
                aria-describedby={`mission-feedback-${mission.id}`}
                placeholder="A〜Zで入力"
              />
              <button type="submit">回答を確認</button>
            </div>
          </form>

          <p id={`mission-feedback-${mission.id}`} className="mission-feedback" aria-live="polite">
            {feedback}
          </p>

          {solved && (
            <aside className="mission-explanation">
              <strong>解説</strong>
              <p>{mission.explanation}</p>
            </aside>
          )}
        </article>
      </div>
    </section>
  )
}
