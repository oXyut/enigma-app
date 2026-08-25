import { describe, expect, it } from 'vitest'

import { enigmaEngine } from '../domain'
import {
  DECRYPTION_MISSIONS,
  generateMissionCiphertext,
  isCorrectMissionAnswer,
  validateMissionCiphertexts,
} from './missions'

describe('decryption missions', () => {
  it('基本・プラグボード・リング/ダブルステップの3段階を定義する', () => {
    expect(DECRYPTION_MISSIONS.map((mission) => mission.id)).toEqual([
      'basic-order',
      'plugboard',
      'ring-double-step',
    ])
    expect(DECRYPTION_MISSIONS.map((mission) => mission.level)).toEqual([1, 2, 3])
    expect(DECRYPTION_MISSIONS.every((mission) => mission.hints.length > 0)).toBe(true)
  })

  it('実際のEnigmaエンジンで暗号文を再生成・一括検証できる', () => {
    expect(generateMissionCiphertext(enigmaEngine, DECRYPTION_MISSIONS[0]!)).toBe('ANKY')
    expect(validateMissionCiphertexts(enigmaEngine).every((result) => result.valid)).toBe(true)
  })

  it('同一設定で暗号文を処理すると期待平文へ戻る', () => {
    for (const mission of DECRYPTION_MISSIONS) {
      const plainText = enigmaEngine.encodeText(mission.ciphertext, mission.config)
        .map((result) => result.output)
        .join('')
      expect(plainText).toBe(mission.expectedPlaintext)
    }
  })

  it('回答では大文字小文字と空白を正規化する', () => {
    expect(isCorrectMissionAnswer(DECRYPTION_MISSIONS[0]!, 'co de')).toBe(true)
    expect(isCorrectMissionAnswer(DECRYPTION_MISSIONS[0]!, 'CODES')).toBe(false)
  })
})
