import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_CONFIG, enigmaEngine, positionsToLetters, type MachineConfig } from './domain'
import {
  EncodingHistory,
  MachineConfigForm,
  OnScreenKeyboard,
  RotorWindows,
  SignalDiagram,
  TraceControls,
  type PlaybackSpeed,
} from './features/simulator'
import { useEnigmaSession } from './app/useEnigmaSession'
import { MissionPanel, TutorialPanel, useLearningProgress } from './features/learning'

const NAV_ITEMS = [
  ['learn', '仕組みを学ぶ'],
  ['simulator', 'シミュレータ'],
  ['missions', '復号ミッション'],
] as const

function App() {
  const session = useEnigmaSession(enigmaEngine, DEFAULT_CONFIG)
  const [draftConfig, setDraftConfig] = useState<MachineConfig>(DEFAULT_CONFIG)
  const [textInput, setTextInput] = useState('')
  const [activeStepIndex, setActiveStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState<PlaybackSpeed>(1)
  const [verification, setVerification] = useState<ReturnType<typeof session.verifyDecryption>>(null)
  const { progress, completeTutorial, completeMission, resetProgress } = useLearningProgress()

  const validation = useMemo(() => enigmaEngine.validateConfig(draftConfig), [draftConfig])
  const totalSteps = session.activeResult?.trace.length ?? 0
  const finalStepIndex = Math.max(totalSteps - 1, 0)
  const visibleTraceStep = session.activeResult?.trace[activeStepIndex]
  const previousVisibleTraceStep = activeStepIndex > 0
    ? session.activeResult?.trace[activeStepIndex - 1]
    : undefined
  const visibleMachineState = visibleTraceStep
    ? { positions: visibleTraceStep.positions }
    : session.machineState
  const previousVisibleMachineState = previousVisibleTraceStep
    ? { positions: previousVisibleTraceStep.positions }
    : undefined

  const enterLetter = useCallback((letter: string) => {
    const result = session.encodeLetter(letter)
    if (result) {
      setActiveStepIndex(0)
      setIsPlaying(false)
      setVerification(null)
    }
  }, [session])

  useEffect(() => {
    const handlePhysicalKeyboard = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      const target = event.target as HTMLElement | null
      if (target?.matches('input, textarea, select, [contenteditable="true"]')) return
      if (/^[a-z]$/i.test(event.key)) {
        event.preventDefault()
        enterLetter(event.key)
      }
    }
    window.addEventListener('keydown', handlePhysicalKeyboard)
    return () => window.removeEventListener('keydown', handlePhysicalKeyboard)
  }, [enterLetter])

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return
    if (activeStepIndex >= totalSteps - 1) {
      setIsPlaying(false)
      return
    }
    const timer = window.setTimeout(
      () => setActiveStepIndex((current) => Math.min(current + 1, totalSteps - 1)),
      760 / speed,
    )
    return () => window.clearTimeout(timer)
  }, [activeStepIndex, isPlaying, speed, totalSteps])

  const applyConfiguration = () => {
    if (!validation.valid) return
    if (session.applyConfig(draftConfig)) {
      setActiveStepIndex(0)
      setVerification(null)
    }
  }

  const resetConfiguration = () => {
    setDraftConfig(DEFAULT_CONFIG)
    session.applyConfig(DEFAULT_CONFIG)
    setActiveStepIndex(0)
    setVerification(null)
  }

  const submitText = (event: React.FormEvent) => {
    event.preventDefault()
    if (session.encodeText(textInput)) {
      setTextInput('')
      setActiveStepIndex(0)
      setVerification(null)
    }
  }

  const resetSession = () => {
    session.reset()
    setActiveStepIndex(0)
    setIsPlaying(false)
    setVerification(null)
  }

  const scrollToSimulator = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.querySelector('#simulator')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const loadMissionConfig = (config: MachineConfig) => {
    setDraftConfig(config)
    session.applyConfig(config)
    setActiveStepIndex(0)
    setVerification(null)
    scrollToSimulator()
  }

  return (
    <>
      <a className="skip-link" href="#simulator">シミュレータへ移動</a>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="ENIGMA LAB トップ">
          <span className="wordmark-mark">E</span><span>ENIGMA LAB</span>
        </a>
        <nav aria-label="主要ナビゲーション">
          {NAV_ITEMS.map(([href, label]) => <a href={`#${href}`} key={href}>{label}</a>)}
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <p className="eyebrow">ENIGMA I / INTERACTIVE SIGNAL LAB</p>
            <h1>暗号機の内側を、<br /><em>一接点ずつ</em>追う。</h1>
          </div>
          <div className="hero-copy">
            <p>キーからランプまで、電流が通過したすべての接点を表示します。結果だけではなく、なぜその文字になったかを説明できるシミュレータです。</p>
            <a className="hero-cta" href="#simulator">シミュレータを起動 <span aria-hidden="true">↓</span></a>
          </div>
          <dl className="hero-facts">
            <div><dt>MODEL</dt><dd>Enigma I</dd></div>
            <div><dt>ROTORS</dt><dd>I — V</dd></div>
            <div><dt>TRACE</dt><dd>12 stages</dd></div>
            <div><dt>MODE</dt><dd>Reciprocal</dd></div>
          </dl>
        </section>

        <section className="principle-strip" aria-label="Enigma の処理順">
          <span>KEY</span><i>→</i><span>PLUG</span><i>→</i><span>III</span><i>→</i><span>II</span><i>→</i><span>I</span><i>→</i><span>UKW</span><i>↩</i><span>I</span><i>→</i><span>II</span><i>→</i><span>III</span><i>→</i><span>PLUG</span><i>→</i><span>LAMP</span>
        </section>

        <section id="simulator" className="section simulator-section">
          <div className="section-heading">
            <div><span className="section-index">01 / SIMULATOR</span><h2>信号経路を観察する</h2></div>
            <p>文字を入力すると、ローターが先に回転し、その後に電気信号が往路・反転・復路を通ります。</p>
          </div>

          <div className="simulator-layout">
            <aside className="machine-sidebar">
              <RotorWindows config={session.config} state={visibleMachineState} previousState={previousVisibleMachineState} />
              <details className="config-disclosure">
                <summary>鍵設定を変更</summary>
                <MachineConfigForm config={draftConfig} onChange={setDraftConfig} errors={validation.errors} onReset={resetConfiguration} />
                <button className="apply-config-button" type="button" disabled={!validation.valid} onClick={applyConfiguration}>
                  設定を適用して初期化
                </button>
              </details>
              <div className="machine-state-readout" aria-label="現在の鍵設定">
                <span>CURRENT KEY</span>
                <strong>{session.config.rotorIds.join(' · ')}</strong>
                <code>RING {positionsToLetters(session.config.ringSettings)}</code>
                <code>START {positionsToLetters(session.config.initialPositions)}</code>
              </div>
            </aside>

            <div className="machine-main">
              <div className="io-readout" aria-live="polite">
                <div><span>INPUT / 入力列</span><output>{session.inputText || '—'}</output></div>
                <div><span>OUTPUT / 出力列</span><output>{session.outputText || '—'}</output></div>
              </div>

              <SignalDiagram result={session.activeResult} activeStepIndex={activeStepIndex} />
              <TraceControls
                activeStepIndex={activeStepIndex}
                totalSteps={totalSteps}
                isPlaying={isPlaying}
                speed={speed}
                onPrevious={() => { setIsPlaying(false); setActiveStepIndex((value) => Math.max(value - 1, 0)) }}
                onNext={() => setActiveStepIndex((value) => Math.min(value + 1, finalStepIndex))}
                onTogglePlay={() => setIsPlaying((value) => !value)}
                onComplete={() => { setIsPlaying(false); setActiveStepIndex(finalStepIndex) }}
                onSpeedChange={setSpeed}
              />

              <div className="input-workbench">
                <div><p className="panel-kicker">KEYBOARD / TASTATUR</p><p>画面または物理キーボードで A〜Z を入力</p></div>
                <OnScreenKeyboard onKey={enterLetter} activeLetter={session.activeResult?.input} />
                <form className="text-input-form" onSubmit={submitText}>
                  <label htmlFor="message-input">複数文字をまとめて入力</label>
                  <div>
                    <input id="message-input" value={textInput} onChange={(event) => setTextInput(event.target.value)} placeholder="HELLO WORLD" autoComplete="off" />
                    <button type="submit" disabled={!textInput.trim()}>処理</button>
                  </div>
                </form>
              </div>

              {session.error && <p className="app-error" role="alert">{session.error}</p>}
              <EncodingHistory
                entries={session.history}
                activeIndex={session.activeHistoryId}
                onSelect={(index) => { session.selectHistory(index); setActiveStepIndex(0); setIsPlaying(false) }}
                onUndo={() => { session.undo(); setActiveStepIndex(0); setVerification(null) }}
              />

              <div className="verification-panel">
                <div>
                  <span className="section-index">RECIPROCITY CHECK</span>
                  <h3>同じ初期設定で復号する</h3>
                  <p>現在の出力列を、機械を初期位置へ戻して同じ処理へ通します。</p>
                </div>
                <div className="verification-actions">
                  <button type="button" disabled={!session.outputText} onClick={() => setVerification(session.verifyDecryption())}>復号で検証</button>
                  <button type="button" className="quiet-button" onClick={resetSession}>入力をリセット</button>
                </div>
                {verification && (
                  <div className={verification.matches ? 'verification-result is-success' : 'verification-result is-failure'} role="status">
                    <span>{verification.ciphertext}</span><i aria-hidden="true">→</i><strong>{verification.recoveredText}</strong>
                    <p>{verification.matches ? '元の入力列と一致しました。暗号化と復号は同じ変換です。' : '一致しません。設定と初期位置を確認してください。'}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="learn" className="section learning-section">
          <div className="section-heading">
            <div><span className="section-index">02 / GUIDED COURSE</span><h2>機構を順番に理解する</h2></div>
            <p>部品の名称からダブルステップと相反性まで、6段階で定義と実際の挙動を結び付けます。</p>
          </div>
          <TutorialPanel
            completedIds={progress.completedTutorialIds}
            onComplete={completeTutorial}
            onRequestExperiment={scrollToSimulator}
          />
        </section>

        <section id="missions" className="section missions-section">
          <div className="section-heading">
            <div><span className="section-index">03 / MISSIONS</span><h2>鍵設定から平文を取り戻す</h2></div>
            <div className="section-heading-side">
              <p>3つの暗号文を、指定された設定と同じ機械処理で復号します。正解後に各工程を解説します。</p>
              <button type="button" className="reset-progress-button" onClick={resetProgress}>学習進捗をリセット</button>
            </div>
          </div>
          <MissionPanel
            completedIds={progress.completedMissionIds}
            onComplete={completeMission}
            onLoadConfig={loadMissionConfig}
          />
        </section>
      </main>

      <footer>
        <div className="wordmark"><span className="wordmark-mark">E</span><span>ENIGMA LAB</span></div>
        <p>Enigma Iの電気経路と機械的ステップを、再現可能な計算として観察する学習環境。</p>
      </footer>
    </>
  )
}

export default App
