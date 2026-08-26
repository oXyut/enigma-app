import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_CONFIG, enigmaEngine, type MachineConfig } from './domain'
import { useEnigmaSession } from './app/useEnigmaSession'
import { EncodingHistory, MachineConfigForm, TraceControls, type PlaybackSpeed } from './features/simulator'
import { EnigmaIntroduction } from './features/introduction'
import { EnigmaMachine, type MachineMode } from './features/machine'
import { MissionPanel, TutorialPanel, useLearningProgress } from './features/learning'

const NAV_ITEMS = [
  ['machine', '機械を操作する'],
  ['learn', '仕組みを読む'],
  ['missions', '復号ミッション'],
] as const

function App() {
  const session = useEnigmaSession(enigmaEngine, DEFAULT_CONFIG)
  const [draftConfig, setDraftConfig] = useState<MachineConfig>(DEFAULT_CONFIG)
  const [textInput, setTextInput] = useState('')
  const [activeStepIndex, setActiveStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState<PlaybackSpeed>(1)
  const [machineMode, setMachineMode] = useState<MachineMode>('operate')
  const [verification, setVerification] = useState<ReturnType<typeof session.verifyDecryption>>(null)
  const { progress, completeTutorial, completeMission, resetProgress } = useLearningProgress()

  const validation = useMemo(() => enigmaEngine.validateConfig(draftConfig), [draftConfig])
  const totalSteps = session.activeResult?.trace.length ?? 0
  const finalStepIndex = Math.max(totalSteps - 1, 0)
  const visibleTraceStep = session.activeResult?.trace[activeStepIndex]
  const previousVisibleTraceStep = activeStepIndex > 0 ? session.activeResult?.trace[activeStepIndex - 1] : undefined
  const visibleMachineState = visibleTraceStep ? { positions: visibleTraceStep.positions } : session.machineState
  const previousVisibleMachineState = previousVisibleTraceStep ? { positions: previousVisibleTraceStep.positions } : undefined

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
    const timer = window.setTimeout(() => setActiveStepIndex((current) => Math.min(current + 1, totalSteps - 1)), 760 / speed)
    return () => window.clearTimeout(timer)
  }, [activeStepIndex, isPlaying, speed, totalSteps])

  const applyConfiguration = () => {
    if (!validation.valid) return
    if (session.applyConfig(draftConfig)) {
      setActiveStepIndex(0)
      setVerification(null)
      setMachineMode('operate')
    }
  }

  const resetConfiguration = () => {
    setDraftConfig(DEFAULT_CONFIG)
    session.applyConfig(DEFAULT_CONFIG)
    setActiveStepIndex(0)
    setVerification(null)
    setMachineMode('operate')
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

  const scrollToMachine = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.querySelector('#machine')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const loadMissionConfig = (config: MachineConfig) => {
    setDraftConfig(config)
    session.applyConfig(config)
    setActiveStepIndex(0)
    setVerification(null)
    setMachineMode('operate')
    scrollToMachine()
  }

  return (
    <>
      <a className="skip-link" href="#machine">機械操作へ移動</a>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="ENIGMA LAB トップ"><span className="wordmark-mark">E</span><span>ENIGMA LAB</span></a>
        <nav aria-label="主要ナビゲーション">{NAV_ITEMS.map(([href, label]) => <a href={`#${href}`} key={href}>{label}</a>)}</nav>
      </header>

      <main id="top">
        <EnigmaIntroduction onTryLetter={scrollToMachine} />

        <section className="section machine-section" id="machine">
          <div className="section-heading">
            <div><span className="section-index">02 / THE MACHINE</span><h2>機械を開いて、1文字を追う</h2></div>
            <p>まずは設定を変えずにAキーを押してください。入力前のローター回転、部品上の信号、最後のランプ点灯を同じ模型で観察できます。</p>
          </div>

          <div className="io-readout" aria-live="polite">
            <div><span>INPUT / 入力列</span><output>{session.inputText || '—'}</output></div>
            <div><span>OUTPUT / 出力列</span><output>{session.outputText || '—'}</output></div>
          </div>

          <EnigmaMachine config={session.config} state={visibleMachineState} previousState={previousVisibleMachineState} result={session.activeResult} activeStepIndex={activeStepIndex} mode={machineMode} onModeChange={setMachineMode} onKey={enterLetter} />

          {machineMode === 'settings' && (
            <section className="machine-settings-panel" aria-labelledby="machine-settings-title">
              <div className="machine-settings-panel__heading">
                <div><span className="panel-kicker">KEY SETTINGS / SCHLÜSSEL</span><h3 id="machine-settings-title">詳細設定</h3></div>
                <p>設定を変えると履歴とローター位置は初期化されます。</p>
              </div>
              <MachineConfigForm config={draftConfig} onChange={setDraftConfig} errors={validation.errors} onReset={resetConfiguration} />
              <button className="apply-config-button" type="button" disabled={!validation.valid} onClick={applyConfiguration}>設定を適用して機械を初期化</button>
            </section>
          )}

          <div className="trace-workbench">
            <TraceControls activeStepIndex={activeStepIndex} totalSteps={totalSteps} isPlaying={isPlaying} speed={speed} onPrevious={() => { setIsPlaying(false); setActiveStepIndex((value) => Math.max(value - 1, 0)) }} onNext={() => setActiveStepIndex((value) => Math.min(value + 1, finalStepIndex))} onTogglePlay={() => setIsPlaying((value) => !value)} onComplete={() => { setIsPlaying(false); setActiveStepIndex(finalStepIndex) }} onSpeedChange={setSpeed} />
            <div className="input-workbench">
              <div><p className="panel-kicker">KEYBOARD / TASTATUR</p><p>画面キーまたは物理キーボードで A〜Z を入力</p></div>
              <form className="text-input-form" onSubmit={submitText}>
                <label htmlFor="message-input">複数文字をまとめて入力</label>
                <div><input id="message-input" value={textInput} onChange={(event) => setTextInput(event.target.value)} placeholder="HELLO WORLD" autoComplete="off" /><button type="submit" disabled={!textInput.trim()}>処理</button></div>
              </form>
            </div>
          </div>

          {session.error && <p className="app-error" role="alert">{session.error}</p>}
          <EncodingHistory entries={session.history} activeIndex={session.activeHistoryId} onSelect={(index) => { session.selectHistory(index); setActiveStepIndex(0); setIsPlaying(false) }} onUndo={() => { session.undo(); setActiveStepIndex(0); setVerification(null) }} />

          <div className="verification-panel">
            <div><span className="section-index">RECIPROCITY CHECK / 相反性</span><h3>同じ初期設定で復号する</h3><p>現在の出力列を、機械を初期位置へ戻して同じ処理へ通します。</p></div>
            <div className="verification-actions"><button type="button" disabled={!session.outputText} onClick={() => setVerification(session.verifyDecryption())}>復号で検証</button><button type="button" className="quiet-button" onClick={resetSession}>入力をリセット</button></div>
            {verification && <div className={verification.matches ? 'verification-result is-success' : 'verification-result is-failure'} role="status"><span>{verification.ciphertext}</span><i aria-hidden="true">→</i><strong>{verification.recoveredText}</strong><p>{verification.matches ? '元の入力列と一致しました。暗号化と復号は同じ変換です。' : '一致しません。設定と初期位置を確認してください。'}</p></div>}
          </div>
        </section>

        <section id="learn" className="section learning-section">
          <div className="section-heading"><div><span className="section-index">03 / GUIDED COURSE</span><h2>部品と仕組みを順番に読む</h2></div><p>模型の位置と6段階の教材を対応させ、用語、信号の帰路、ダブルステップ、相反性を順に理解します。</p></div>
          <TutorialPanel completedIds={progress.completedTutorialIds} onComplete={completeTutorial} onRequestExperiment={scrollToMachine} />
        </section>

        <section id="missions" className="section missions-section">
          <div className="section-heading"><div><span className="section-index">04 / MISSIONS</span><h2>指定設定で出力列を復号する</h2></div><div className="section-heading-side"><p>後半では、設定を読み込んで3つの出力列を復号します。正解したら機械へ戻り、設定とローターの変化を確かめてください。</p><button type="button" className="reset-progress-button" onClick={resetProgress}>学習進捗をリセット</button></div></div>
          <MissionPanel completedIds={progress.completedMissionIds} onComplete={completeMission} onLoadConfig={loadMissionConfig} />
        </section>
      </main>

      <footer><div className="wordmark"><span className="wordmark-mark">E</span><span>ENIGMA LAB</span></div><p>Enigma Iの電気経路と機械的ステップを、実機の部品配置に沿う模型で観察する学習環境。</p></footer>
    </>
  )
}

export default App
