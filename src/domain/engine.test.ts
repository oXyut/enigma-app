import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CONFIG,
  ROTOR_SPECS,
  encodeLetter,
  encodeText,
  enigmaEngine,
  letterToIndex,
  lettersToPositions,
  positionsToLetters,
  stepRotors,
  transformPlugboard,
  transformRotorForward,
  transformRotorReverse,
  validateConfig,
  type MachineConfig,
} from './index'

const outputOf = (text: string, config: MachineConfig = DEFAULT_CONFIG) =>
  encodeText(text, config).map((result) => result.output).join('')

describe('Enigma I engine', () => {
  it('matches the standard Enigma I known vector', () => {
    expect(outputOf('AAAAA')).toBe('BDZGO')
  })

  it('uses the same operation for enciphering and deciphering', () => {
    const config: MachineConfig = {
      rotorIds: ['V', 'II', 'IV'],
      reflectorId: 'C',
      ringSettings: [1, 12, 25],
      initialPositions: [10, 4, 22],
      plugboardPairs: [
        ['A', 'Z'],
        ['B', 'Y'],
        ['C', 'X'],
        ['D', 'W'],
      ],
    }
    const plainText = 'ENIGMAREVEALSITSOWNPATH'
    const cipherText = outputOf(plainText, config)
    expect(outputOf(cipherText, config)).toBe(plainText)
    expect(cipherText).not.toBe(plainText)
  })

  it('preserves reciprocity across varied valid configurations and text', () => {
    const cases: readonly [MachineConfig, string][] = [
      [DEFAULT_CONFIG, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
      [
        {
          ...DEFAULT_CONFIG,
          rotorIds: ['III', 'V', 'I'],
          reflectorId: 'C',
          ringSettings: [25, 8, 3],
          initialPositions: [24, 16, 5],
        },
        'THEQUICKBROWNFOXJUMPSOVERTHELAZYDOG',
      ],
      [
        {
          ...DEFAULT_CONFIG,
          rotorIds: ['IV', 'I', 'II'],
          ringSettings: [6, 17, 10],
          initialPositions: [3, 4, 21],
          plugboardPairs: [
            ['A', 'V'],
            ['B', 'S'],
            ['C', 'G'],
            ['D', 'L'],
            ['F', 'U'],
            ['H', 'Z'],
            ['I', 'N'],
            ['K', 'M'],
            ['O', 'W'],
            ['R', 'X'],
          ],
        },
        'DOUBLESTEPPINGANDRINGSETTINGS',
      ],
    ]

    cases.forEach(([config, plainText]) => {
      expect(outputOf(outputOf(plainText, config), config)).toBe(plainText)
    })
  })

  it('ignores whitespace and normalizes lower-case text', () => {
    expect(outputOf('a a\nA\t aa')).toBe('BDZGO')
    expect(() => outputOf('ABC!')).toThrow(/A〜Z/)
  })

  it('maps every rotor forward and back with position and ring offsets', () => {
    for (const spec of Object.values(ROTOR_SPECS)) {
      for (let input = 0; input < 26; input += 1) {
        const forward = transformRotorForward(input, spec, 19, 7)
        expect(transformRotorReverse(forward, spec, 19, 7)).toBe(input)
      }
    }
  })

  it('applies the ring setting to electrical alignment', () => {
    const rotor = ROTOR_SPECS.I
    expect(transformRotorForward(letterToIndex('A'), rotor, 0, 0)).toBe(letterToIndex('E'))
    expect(transformRotorForward(letterToIndex('A'), rotor, 0, 1)).toBe(letterToIndex('K'))
  })

  it('makes plugboard connections reciprocal and leaves other letters unchanged', () => {
    const pairs = [
      ['A', 'M'],
      ['F', 'I'],
    ] as const
    expect(transformPlugboard(letterToIndex('A'), pairs)).toBe(letterToIndex('M'))
    expect(transformPlugboard(letterToIndex('M'), pairs)).toBe(letterToIndex('A'))
    expect(transformPlugboard(letterToIndex('Z'), pairs)).toBe(letterToIndex('Z'))
  })

  it('steps the right rotor before every electrical path', () => {
    expect(stepRotors(lettersToPositions('AAA'), DEFAULT_CONFIG)).toEqual(
      lettersToPositions('AAB'),
    )
    const result = encodeLetter('A', { positions: [0, 0, 0] }, DEFAULT_CONFIG)
    expect(result.previousState.positions).toEqual([0, 0, 0])
    expect(result.nextState.positions).toEqual([0, 0, 1])
  })

  it('performs the historical middle-rotor double-step', () => {
    // Rotor III is at V: the first key advances the middle rotor D -> E.
    expect(positionsToLetters(stepRotors(lettersToPositions('ADV'), DEFAULT_CONFIG))).toBe('AEW')
    // Rotor II is now at E: the next key advances it again and also advances the left rotor.
    expect(positionsToLetters(stepRotors(lettersToPositions('AEW'), DEFAULT_CONFIG))).toBe('BFX')
  })

  it('produces a complete trace in physical signal order', () => {
    const result = encodeLetter('A', { positions: [0, 0, 0] }, DEFAULT_CONFIG)
    expect(result.trace.map((step) => step.phase)).toEqual([
      'input',
      'step',
      'plugboard-in',
      'rotor-forward',
      'rotor-forward',
      'rotor-forward',
      'reflector',
      'rotor-reverse',
      'rotor-reverse',
      'rotor-reverse',
      'plugboard-out',
      'lamp',
    ])
    expect(result.trace.map((step) => step.component)).toEqual([
      'keyboard',
      'rotors',
      'plugboard',
      'rotor-III',
      'rotor-II',
      'rotor-I',
      'reflector-B',
      'rotor-I',
      'rotor-II',
      'rotor-III',
      'plugboard',
      'lampboard',
    ])
    expect(result.trace[0]?.positions).toEqual([0, 0, 0])
    expect(result.trace.slice(1).every((step) => positionsToLetters(step.positions) === 'AAB')).toBe(
      true,
    )
    expect(result.trace.at(-1)?.output).toBe('B')
  })

  it('validates all configurable constraints', () => {
    expect(enigmaEngine.validateConfig(DEFAULT_CONFIG)).toEqual({ valid: true, errors: [] })

    const invalid = validateConfig({
      ...DEFAULT_CONFIG,
      rotorIds: ['I', 'I', 'III'],
      ringSettings: [-1, 0, 26],
      initialPositions: [0, 1.5, 2],
      plugboardPairs: [
        ['A', 'A'],
        ['A', 'C'],
        ['D', '1'],
        ['E', 'F'],
        ['G', 'H'],
        ['I', 'J'],
        ['K', 'L'],
        ['M', 'N'],
        ['O', 'P'],
        ['Q', 'R'],
        ['S', 'T'],
      ],
    })
    expect(invalid.valid).toBe(false)
    expect(invalid.errors.join(' ')).toMatch(/同じローター/)
    expect(invalid.errors.join(' ')).toMatch(/リング設定/)
    expect(invalid.errors.join(' ')).toMatch(/初期位置/)
    expect(invalid.errors.join(' ')).toMatch(/最大10組/)
    expect(invalid.errors.join(' ')).toMatch(/それ自身/)
    expect(invalid.errors.join(' ')).toMatch(/複数の組/)
    expect(invalid.errors.join(' ')).toMatch(/A〜Z/)
  })
})
