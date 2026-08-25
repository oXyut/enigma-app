import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG, type EncodingResult, type EnigmaEngine, type MachineState } from '../domain/types'
import { normalizeEnigmaText, useEnigmaSession } from './useEnigmaSession'

const fakeEngine: EnigmaEngine = {
  validateConfig: () => ({ valid: true, errors: [] }),
  encodeText: (text, config) => {
    let state: MachineState = { positions: config.initialPositions }
    return [...text].map((letter) => {
      const result = fakeEngine.encodeLetter(letter, state, config)
      state = result.nextState
      return result
    })
  },
  encodeLetter: (letter, state): EncodingResult => ({
    input: letter,
    output: letter === 'A' ? 'B' : 'A',
    previousState: state,
    nextState: { positions: [state.positions[0], state.positions[1], (state.positions[2] + 1) % 26] },
    trace: [],
  }),
}

describe('normalizeEnigmaText', () => {
  it('大文字化して空白を除去する', () => {
    expect(normalizeEnigmaText('a b\nc')).toEqual({ text: 'ABC', error: null })
  })

  it('英字以外を明示的に拒否する', () => {
    expect(normalizeEnigmaText('ABC1').error).toContain('A〜Z')
  })
})

describe('useEnigmaSession', () => {
  it('履歴、取消、リセットを同じ状態スナップショットで管理する', () => {
    const { result } = renderHook(() => useEnigmaSession(fakeEngine, DEFAULT_CONFIG))

    act(() => { result.current.encodeLetter('a') })
    expect(result.current.inputText).toBe('A')
    expect(result.current.outputText).toBe('B')
    expect(result.current.machineState.positions[2]).toBe(1)

    act(() => { result.current.undo() })
    expect(result.current.history).toHaveLength(0)
    expect(result.current.machineState.positions[2]).toBe(0)

    act(() => { result.current.encodeText('aa') })
    expect(result.current.history).toHaveLength(2)
    act(() => { result.current.reset() })
    expect(result.current.history).toHaveLength(0)
  })
})
