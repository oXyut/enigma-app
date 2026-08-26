import type { EncodingResult, MachineConfig, MachineState, TraceDirection, TraceStep } from '../../domain/types'
import { InternalSignalOverlay } from './InternalSignalOverlay'
import { Lampboard } from './Lampboard'
import { MachineKeyboard } from './MachineKeyboard'
import { MachineModeSwitch, type MachineMode } from './MachineModeSwitch'
import { Plugboard } from './Plugboard'
import { ReflectorPanel } from './ReflectorPanel'
import { RotorBank } from './RotorBank'

export interface EnigmaMachineProps {
  config: MachineConfig
  state: MachineState
  /** Compatibility input for callers that already calculate the preceding visible state. */
  previousState?: MachineState
  result: EncodingResult | null
  activeStepIndex: number
  mode: MachineMode
  onModeChange: (mode: MachineMode) => void
  onKey: (letter: string) => void
}

const alphabetLetter = (index: number) => String.fromCharCode(65 + index)

const directionLabel: Record<TraceDirection, string> = {
  none: '状態',
  forward: '往路',
  reverse: '復路',
}

function positionText(positions: readonly number[]) {
  return positions.map(alphabetLetter).join(' ')
}

function clampStep(result: EncodingResult | null, activeStepIndex: number) {
  if (!result || result.trace.length === 0) return -1
  return Math.min(Math.max(activeStepIndex, 0), result.trace.length - 1)
}

function activeTrace(result: EncodingResult | null, activeStepIndex: number): TraceStep | null {
  const index = clampStep(result, activeStepIndex)
  return index >= 0 ? result?.trace[index] ?? null : null
}

export function EnigmaMachine({
  config,
  state,
  previousState,
  result,
  activeStepIndex,
  mode,
  onModeChange,
  onKey,
}: EnigmaMachineProps) {
  const visibleStepIndex = clampStep(result, activeStepIndex)
  const step = activeTrace(result, activeStepIndex)
  const visibleState = step ? { positions: step.positions } : state
  const previousPositions = visibleStepIndex > 0 && result
    ? result.trace[visibleStepIndex - 1]?.positions
    : previousState?.positions ?? result?.previousState.positions
  const isFirstOperation = result === null
  const isComplete = step?.phase === 'lamp'
  const statusText = result && step
    ? `工程 ${visibleStepIndex + 1} / ${result.trace.length}。${step.label}。${step.input} から ${step.output}。${directionLabel[step.direction]}。ローター位置 ${positionText(step.positions)}。`
    : '入力待ち。A〜Zのキーを押すと、ローターが回転して信号経路を表示します。'

  return (
    <section className={`machine-shell machine-shell--${mode}`} aria-labelledby="machine-title">
      <div className="machine-shell__header">
        <div>
          <p className="machine-kicker">ENIGMA I / ELECTROMECHANICAL CIPHER MACHINE</p>
          <h2 id="machine-title">回転する配線で、文字を変える暗号機。</h2>
        </div>
        <MachineModeSwitch mode={mode} onModeChange={onModeChange} />
      </div>

      <p className="machine-status" aria-live="polite">{statusText}</p>

      <div className="machine-workspace">
        <div className="machine-body" aria-label="Enigma模型">
          <div className="machine-body__screws" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="machine-plate">
            <div className="machine-plate__brand">ENIGMA <small>MODEL I</small></div>
            <RotorBank
              config={config}
              state={visibleState}
              previousPositions={previousPositions}
              activeComponent={step?.component}
            />
            {mode === 'internal' && (
              <ReflectorPanel reflectorId={config.reflectorId} active={step?.phase === 'reflector'} />
            )}
            <Lampboard activeLetter={step?.component === 'lampboard' ? step.output : null} activeComponent={step?.component} />
            <MachineKeyboard
              onKey={onKey}
              activeLetter={step?.component === 'keyboard' ? step.output : result?.input}
            />
            <Plugboard
              pairs={config.plugboardPairs}
              activeComponent={step?.component}
              activeInput={step?.component === 'plugboard' ? step.input : undefined}
              activeOutput={step?.component === 'plugboard' ? step.output : undefined}
            />
            {mode === 'internal' && result && (
              <div className="machine-overlay" aria-hidden="true">
                <span className="machine-overlay__wire machine-overlay__wire--forward" />
                <span className="machine-overlay__wire machine-overlay__wire--reverse" />
                <span className="machine-overlay__tag machine-overlay__tag--input">入力 →</span>
                <span className="machine-overlay__tag machine-overlay__tag--reflector">反転 ↔</span>
                <span className="machine-overlay__tag machine-overlay__tag--output">← 出力</span>
              </div>
            )}
          </div>
          <div className="machine-body__feet" aria-hidden="true"><i /><i /></div>
        </div>

        {mode === 'internal' && (
          <InternalSignalOverlay result={result} activeStepIndex={visibleStepIndex} />
        )}

        {mode === 'settings' && (
          <SettingsPanel config={config} state={state} />
        )}
      </div>

      <div className="machine-guidance" role="status">
        {isFirstOperation ? (
          <>
            <span className="machine-guidance__step">FIRST CONTACT</span>
            <strong>Aキーを押してください</strong>
            <p>画面キーボードからA〜Zを選ぶと、右ローターが回転してランプまでの経路が始まります。</p>
          </>
        ) : isComplete ? (
          <>
            <span className="machine-guidance__step">SIGNAL RECEIVED</span>
            <strong>{result?.input} → {result?.output}</strong>
            <p>ランプが点灯しました。内部を開いて、なぜこの文字になったか確認できます。</p>
            {mode !== 'internal' && <button type="button" onClick={() => onModeChange('internal')}>内部を開いて確認する <span aria-hidden="true">→</span></button>}
          </>
        ) : (
          <>
            <span className="machine-guidance__step">SIGNAL IN MOTION</span>
            <strong>{result?.input} → {step?.output ?? '—'}</strong>
            <p>現在の部品がハイライトされています。内部モードでは12工程を順番に追えます。</p>
          </>
        )}
      </div>

      {result && (
        <ol className="sim-signal-diagram__mobile-list machine-compat-trace" aria-label="信号経路の工程一覧">
          {result.trace.map((traceStep, index) => (
            <li key={`compat-${traceStep.phase}-${index}`} className={index === visibleStepIndex ? 'is-active' : undefined}>
              <strong>{traceStep.component}</strong>
              <span>{traceStep.input} → {traceStep.output}</span>
              <small>{traceStep.label}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function SettingsPanel({ config, state }: { config: MachineConfig; state: MachineState }) {
  return (
    <aside className="machine-settings" aria-labelledby="machine-settings-title">
      <div className="machine-settings__heading">
        <div>
          <span className="machine-kicker">KEY SHEET / DETAILS</span>
          <h3 id="machine-settings-title">現在の詳細設定</h3>
        </div>
        <span className="machine-settings__seal" aria-hidden="true">I</span>
      </div>
      <dl className="machine-settings__list">
        <div><dt>ローター順 / 左・中央・右</dt><dd>{config.rotorIds.join(' · ')}</dd></div>
        <div><dt>リング設定</dt><dd>{config.ringSettings.map(alphabetLetter).join(' · ')}</dd></div>
        <div><dt>現在位置</dt><dd>{positionText(state.positions)}</dd></div>
        <div><dt>初期位置</dt><dd>{positionText(config.initialPositions)}</dd></div>
        <div><dt>反転ローター</dt><dd>{config.reflectorId}</dd></div>
      </dl>
      <div className="machine-settings__plugboard">
        <span>プラグボード接続</span>
        <strong>{config.plugboardPairs.length ? config.plugboardPairs.map(([a, b]) => `${a}↔${b}`).join('  ') : '接続なし'}</strong>
      </div>
      <p className="machine-settings__note">設定の編集はApp側の設定フォームから行えます。この表示は模型に反映中の値です。</p>
    </aside>
  )
}
