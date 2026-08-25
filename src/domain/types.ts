export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' as const

export type RotorId = 'I' | 'II' | 'III' | 'IV' | 'V'
export type ReflectorId = 'B' | 'C'
export type RotorTuple<T> = readonly [T, T, T]
export type PlugboardPair = readonly [string, string]

export interface RotorSpec {
  readonly id: RotorId
  readonly wiring: string
  readonly notches: string
}

export interface ReflectorSpec {
  readonly id: ReflectorId
  readonly wiring: string
}

export interface MachineConfig {
  /** Rotor order is always left, middle, right. */
  readonly rotorIds: RotorTuple<RotorId>
  readonly reflectorId: ReflectorId
  /** Ring settings are zero-based: A=0, B=1, ... Z=25. */
  readonly ringSettings: RotorTuple<number>
  /** Initial window letters, represented as zero-based alphabet indexes. */
  readonly initialPositions: RotorTuple<number>
  readonly plugboardPairs: readonly PlugboardPair[]
}

export interface MachineState {
  /** Current window letters in left, middle, right order. */
  readonly positions: RotorTuple<number>
}

export type TracePhase =
  | 'input'
  | 'step'
  | 'plugboard-in'
  | 'rotor-forward'
  | 'reflector'
  | 'rotor-reverse'
  | 'plugboard-out'
  | 'lamp'

export type TraceDirection = 'none' | 'forward' | 'reverse'

export interface TraceStep {
  readonly phase: TracePhase
  readonly direction: TraceDirection
  readonly component: string
  readonly label: string
  readonly input: string
  readonly output: string
  readonly positions: RotorTuple<number>
}

export interface EncodingResult {
  readonly input: string
  readonly output: string
  readonly previousState: MachineState
  readonly nextState: MachineState
  readonly trace: readonly TraceStep[]
}

export interface ConfigValidationResult {
  readonly valid: boolean
  readonly errors: readonly string[]
}

export interface EnigmaEngine {
  encodeLetter(letter: string, state: MachineState, config: MachineConfig): EncodingResult
  encodeText(text: string, config: MachineConfig): readonly EncodingResult[]
  validateConfig(config: MachineConfig): ConfigValidationResult
}

export const DEFAULT_CONFIG: MachineConfig = {
  rotorIds: ['I', 'II', 'III'],
  reflectorId: 'B',
  ringSettings: [0, 0, 0],
  initialPositions: [0, 0, 0],
  plugboardPairs: [],
}
