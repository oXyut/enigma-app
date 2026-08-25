import { useCallback, useMemo, useState } from 'react'
import type {
  EncodingResult,
  EnigmaEngine,
  MachineConfig,
  MachineState,
} from '../domain/types'

export interface SessionHistoryEntry extends EncodingResult {
  readonly id: number
}

export interface VerificationResult {
  readonly plaintext: string
  readonly ciphertext: string
  readonly recoveredText: string
  readonly matches: boolean
  readonly steps: readonly EncodingResult[]
}

const stateFromConfig = (config: MachineConfig): MachineState => ({
  positions: [...config.initialPositions],
})

export function normalizeEnigmaText(raw: string): { text: string; error: string | null } {
  const withoutWhitespace = raw.replace(/\s/g, '')
  if (/[^a-z]/i.test(withoutWhitespace)) {
    return {
      text: '',
      error: 'Enigma I が処理できる文字は A〜Z です。数字・記号・日本語は取り除いてください。',
    }
  }
  return { text: withoutWhitespace.toUpperCase(), error: null }
}

export function useEnigmaSession(engine: EnigmaEngine, initialConfig: MachineConfig) {
  const [config, setConfigState] = useState(initialConfig)
  const [machineState, setMachineState] = useState<MachineState>(() => stateFromConfig(initialConfig))
  const [history, setHistory] = useState<readonly SessionHistoryEntry[]>([])
  const [activeHistoryId, setActiveHistoryId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const activeResult = useMemo(
    () => history.find((entry) => entry.id === activeHistoryId) ?? history.at(-1) ?? null,
    [activeHistoryId, history],
  )

  const inputText = useMemo(() => history.map((entry) => entry.input).join(''), [history])
  const outputText = useMemo(() => history.map((entry) => entry.output).join(''), [history])

  const encodeLetter = useCallback((rawLetter: string) => {
    const normalized = normalizeEnigmaText(rawLetter)
    if (normalized.error || normalized.text.length !== 1) {
      setError(normalized.error ?? '1回のキー入力では英字を1文字だけ指定してください。')
      return null
    }
    try {
      const result = engine.encodeLetter(normalized.text, machineState, config)
      const entry: SessionHistoryEntry = { ...result, id: history.length }
      setHistory((current) => [...current, entry])
      setMachineState(result.nextState)
      setActiveHistoryId(entry.id)
      setError(null)
      return entry
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '文字を処理できませんでした。')
      return null
    }
  }, [config, engine, history.length, machineState])

  const encodeText = useCallback((rawText: string) => {
    const normalized = normalizeEnigmaText(rawText)
    if (normalized.error) {
      setError(normalized.error)
      return false
    }
    let nextState = machineState
    const newEntries: SessionHistoryEntry[] = []
    for (const letter of normalized.text) {
      const result = engine.encodeLetter(letter, nextState, config)
      newEntries.push({ ...result, id: history.length + newEntries.length })
      nextState = result.nextState
    }
    setHistory((current) => [...current, ...newEntries])
    setMachineState(nextState)
    setActiveHistoryId(newEntries.at(-1)?.id ?? activeHistoryId)
    setError(null)
    return true
  }, [activeHistoryId, config, engine, history.length, machineState])

  const reset = useCallback(() => {
    setMachineState(stateFromConfig(config))
    setHistory([])
    setActiveHistoryId(null)
    setError(null)
  }, [config])

  const undo = useCallback(() => {
    const previousEntry = history.at(-1)
    if (!previousEntry) return
    const remaining = history.slice(0, -1)
    setHistory(remaining)
    setMachineState(previousEntry.previousState)
    setActiveHistoryId(remaining.at(-1)?.id ?? null)
    setError(null)
  }, [history])

  const applyConfig = useCallback((nextConfig: MachineConfig) => {
    const validation = engine.validateConfig(nextConfig)
    if (!validation.valid) {
      setError(validation.errors.join(' '))
      return false
    }
    setConfigState(nextConfig)
    setMachineState(stateFromConfig(nextConfig))
    setHistory([])
    setActiveHistoryId(null)
    setError(null)
    return true
  }, [engine])

  const verifyDecryption = useCallback((): VerificationResult | null => {
    if (!outputText) return null
    const steps = engine.encodeText(outputText, config)
    const recoveredText = steps.map((step) => step.output).join('')
    return {
      plaintext: inputText,
      ciphertext: outputText,
      recoveredText,
      matches: recoveredText === inputText,
      steps,
    }
  }, [config, engine, inputText, outputText])

  return {
    config,
    machineState,
    history,
    activeResult,
    activeHistoryId,
    inputText,
    outputText,
    error,
    encodeLetter,
    encodeText,
    reset,
    undo,
    applyConfig,
    selectHistory: setActiveHistoryId,
    verifyDecryption,
    clearError: () => setError(null),
  }
}
