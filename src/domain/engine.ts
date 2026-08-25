import { REFLECTOR_SPECS, ROTOR_SPECS } from './specs'
import {
  ALPHABET,
  type ConfigValidationResult,
  type EncodingResult,
  type EnigmaEngine,
  type MachineConfig,
  type MachineState,
  type PlugboardPair,
  type RotorSpec,
  type RotorTuple,
  type TraceDirection,
  type TracePhase,
  type TraceStep,
} from './types'

export const modulo = (value: number, divisor = ALPHABET.length): number =>
  ((value % divisor) + divisor) % divisor

export const letterToIndex = (letter: string): number => {
  const normalized = letter.toUpperCase()
  if (normalized.length !== 1 || !ALPHABET.includes(normalized)) {
    throw new Error(`A〜Zの1文字が必要です: ${letter}`)
  }
  return ALPHABET.indexOf(normalized)
}

export const indexToLetter = (index: number): string => {
  if (!Number.isInteger(index) || index < 0 || index >= ALPHABET.length) {
    throw new Error(`文字位置は0〜25の整数で指定してください: ${index}`)
  }
  return ALPHABET[index] ?? ''
}

export const positionsToLetters = (positions: RotorTuple<number>): string =>
  positions.map(indexToLetter).join('')

export const lettersToPositions = (letters: string): RotorTuple<number> => {
  const normalized = letters.toUpperCase()
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new Error(`ローター位置はA〜Zの3文字で指定してください: ${letters}`)
  }
  return [
    letterToIndex(normalized[0] ?? ''),
    letterToIndex(normalized[1] ?? ''),
    letterToIndex(normalized[2] ?? ''),
  ]
}

const copyPositions = (positions: RotorTuple<number>): RotorTuple<number> => [
  positions[0],
  positions[1],
  positions[2],
]

const createState = (positions: RotorTuple<number>): MachineState => ({
  positions: copyPositions(positions),
})

const rotorAtNotch = (spec: RotorSpec, position: number): boolean =>
  spec.notches.includes(indexToLetter(position))

/**
 * Advances all pawl-driven rotors simultaneously before a key's electrical path.
 * The middle rotor advances when either it or the right rotor is at its notch,
 * which creates the characteristic double-step on consecutive key presses.
 */
export const stepRotors = (
  positions: RotorTuple<number>,
  config: MachineConfig,
): RotorTuple<number> => {
  const middleAtNotch = rotorAtNotch(ROTOR_SPECS[config.rotorIds[1]], positions[1])
  const rightAtNotch = rotorAtNotch(ROTOR_SPECS[config.rotorIds[2]], positions[2])

  return [
    modulo(positions[0] + (middleAtNotch ? 1 : 0)),
    modulo(positions[1] + (middleAtNotch || rightAtNotch ? 1 : 0)),
    modulo(positions[2] + 1),
  ]
}

export const transformRotorForward = (
  input: number,
  spec: RotorSpec,
  position: number,
  ringSetting: number,
): number => {
  const shiftedInput = modulo(input + position - ringSetting)
  const wired = letterToIndex(spec.wiring[shiftedInput] ?? '')
  return modulo(wired - position + ringSetting)
}

export const transformRotorReverse = (
  input: number,
  spec: RotorSpec,
  position: number,
  ringSetting: number,
): number => {
  const shiftedInput = modulo(input + position - ringSetting)
  const wired = spec.wiring.indexOf(indexToLetter(shiftedInput))
  return modulo(wired - position + ringSetting)
}

const buildPlugboard = (pairs: readonly PlugboardPair[]): ReadonlyMap<number, number> => {
  const connections = new Map<number, number>()
  pairs.forEach(([first, second]) => {
    const firstIndex = letterToIndex(first)
    const secondIndex = letterToIndex(second)
    connections.set(firstIndex, secondIndex)
    connections.set(secondIndex, firstIndex)
  })
  return connections
}

export const transformPlugboard = (
  input: number,
  pairs: readonly PlugboardPair[],
): number => buildPlugboard(pairs).get(input) ?? input

const validatePositionTuple = (name: string, values: RotorTuple<number>, errors: string[]) => {
  if (
    !Array.isArray(values) ||
    values.length !== 3 ||
    values.some((value) => !Number.isInteger(value) || value < 0 || value > 25)
  ) {
    errors.push(`${name}は0〜25の整数3個で指定してください。`)
  }
}

export const validateConfig = (config: MachineConfig): ConfigValidationResult => {
  const errors: string[] = []
  const rotorIds = config.rotorIds as readonly string[]

  if (
    !Array.isArray(rotorIds) ||
    rotorIds.length !== 3 ||
    rotorIds.some((rotorId) => !Object.hasOwn(ROTOR_SPECS, rotorId))
  ) {
    errors.push('ローターはI〜Vから3枚選択してください。')
  } else if (new Set(rotorIds).size !== 3) {
    errors.push('同じローターを複数の位置に設定できません。')
  }

  if (!Object.hasOwn(REFLECTOR_SPECS, config.reflectorId)) {
    errors.push('反転ローターはBまたはCを選択してください。')
  }

  validatePositionTuple('リング設定', config.ringSettings, errors)
  validatePositionTuple('初期位置', config.initialPositions, errors)

  if (!Array.isArray(config.plugboardPairs)) {
    errors.push('プラグボード設定が不正です。')
  } else {
    if (config.plugboardPairs.length > 10) {
      errors.push('プラグボードは最大10組までです。')
    }
    const connected = new Set<string>()
    config.plugboardPairs.forEach((pair, pairIndex) => {
      if (!Array.isArray(pair) || pair.length !== 2) {
        errors.push(`プラグボード${pairIndex + 1}組目は2文字で指定してください。`)
        return
      }
      const [rawFirst, rawSecond] = pair
      const first = typeof rawFirst === 'string' ? rawFirst.toUpperCase() : ''
      const second = typeof rawSecond === 'string' ? rawSecond.toUpperCase() : ''
      if (!/^[A-Z]$/.test(first) || !/^[A-Z]$/.test(second)) {
        errors.push(`プラグボード${pairIndex + 1}組目はA〜Zで指定してください。`)
        return
      }
      if (first === second) {
        errors.push(`プラグボードで${first}をそれ自身には接続できません。`)
      }
      for (const letter of [first, second]) {
        if (connected.has(letter)) {
          errors.push(`プラグボードの${letter}は複数の組に使用できません。`)
        }
        connected.add(letter)
      }
    })
  }

  return { valid: errors.length === 0, errors }
}

const traceStep = (
  phase: TracePhase,
  direction: TraceDirection,
  component: string,
  label: string,
  input: number | string,
  output: number | string,
  positions: RotorTuple<number>,
): TraceStep => ({
  phase,
  direction,
  component,
  label,
  input: typeof input === 'number' ? indexToLetter(input) : input,
  output: typeof output === 'number' ? indexToLetter(output) : output,
  positions: copyPositions(positions),
})

const assertValidConfig = (config: MachineConfig) => {
  const validation = validateConfig(config)
  if (!validation.valid) {
    throw new Error(`機械設定が不正です: ${validation.errors.join(' ')}`)
  }
}

export const encodeLetter = (
  letter: string,
  state: MachineState,
  config: MachineConfig,
): EncodingResult => {
  assertValidConfig(config)
  if (
    !Array.isArray(state.positions) ||
    state.positions.length !== 3 ||
    state.positions.some((value) => !Number.isInteger(value) || value < 0 || value > 25)
  ) {
    throw new Error('現在位置は0〜25の整数3個で指定してください。')
  }

  const normalizedLetter = letter.toUpperCase()
  let signal = letterToIndex(normalizedLetter)
  const previousState = createState(state.positions)
  const steppedPositions = stepRotors(state.positions, config)
  const trace: TraceStep[] = []

  trace.push(
    traceStep('input', 'none', 'keyboard', '入力キー', signal, signal, state.positions),
    traceStep(
      'step',
      'none',
      'rotors',
      'キー入力前のローター回転',
      positionsToLetters(state.positions),
      positionsToLetters(steppedPositions),
      steppedPositions,
    ),
  )

  const plugboardInput = signal
  signal = transformPlugboard(signal, config.plugboardPairs)
  trace.push(
    traceStep(
      'plugboard-in',
      'forward',
      'plugboard',
      'プラグボード（往路）',
      plugboardInput,
      signal,
      steppedPositions,
    ),
  )

  for (const rotorIndex of [2, 1, 0] as const) {
    const input = signal
    const rotorId = config.rotorIds[rotorIndex]
    signal = transformRotorForward(
      signal,
      ROTOR_SPECS[rotorId],
      steppedPositions[rotorIndex],
      config.ringSettings[rotorIndex],
    )
    trace.push(
      traceStep(
        'rotor-forward',
        'forward',
        `rotor-${rotorId}`,
        `ローター${rotorId}（往路）`,
        input,
        signal,
        steppedPositions,
      ),
    )
  }

  const reflectorInput = signal
  signal = letterToIndex(REFLECTOR_SPECS[config.reflectorId].wiring[signal] ?? '')
  trace.push(
    traceStep(
      'reflector',
      'reverse',
      `reflector-${config.reflectorId}`,
      `反転ローター${config.reflectorId}`,
      reflectorInput,
      signal,
      steppedPositions,
    ),
  )

  for (const rotorIndex of [0, 1, 2] as const) {
    const input = signal
    const rotorId = config.rotorIds[rotorIndex]
    signal = transformRotorReverse(
      signal,
      ROTOR_SPECS[rotorId],
      steppedPositions[rotorIndex],
      config.ringSettings[rotorIndex],
    )
    trace.push(
      traceStep(
        'rotor-reverse',
        'reverse',
        `rotor-${rotorId}`,
        `ローター${rotorId}（復路）`,
        input,
        signal,
        steppedPositions,
      ),
    )
  }

  const plugboardOutputInput = signal
  signal = transformPlugboard(signal, config.plugboardPairs)
  trace.push(
    traceStep(
      'plugboard-out',
      'reverse',
      'plugboard',
      'プラグボード（復路）',
      plugboardOutputInput,
      signal,
      steppedPositions,
    ),
    traceStep('lamp', 'none', 'lampboard', '点灯ランプ', signal, signal, steppedPositions),
  )

  return {
    input: normalizedLetter,
    output: indexToLetter(signal),
    previousState,
    nextState: createState(steppedPositions),
    trace,
  }
}

export const encodeText = (
  text: string,
  config: MachineConfig,
): readonly EncodingResult[] => {
  assertValidConfig(config)
  const normalized = text.toUpperCase().replace(/\s/g, '')
  if (!/^[A-Z]*$/.test(normalized)) {
    const invalid = [...normalized].find((letter) => !ALPHABET.includes(letter)) ?? ''
    throw new Error(`A〜Zと空白だけを入力できます: ${invalid}`)
  }

  const results: EncodingResult[] = []
  let state = createState(config.initialPositions)
  for (const letter of normalized) {
    const result = encodeLetter(letter, state, config)
    results.push(result)
    state = result.nextState
  }
  return results
}

export const createEnigmaEngine = (): EnigmaEngine => ({
  encodeLetter,
  encodeText,
  validateConfig,
})

export const enigmaEngine: EnigmaEngine = createEnigmaEngine()
