import type { EnigmaEngine, MachineConfig } from '../domain/types'

export type MissionId = 'basic-order' | 'plugboard' | 'ring-double-step'
export type MissionLevel = 1 | 2 | 3
export type MissionConfigField =
  | 'rotorIds'
  | 'reflectorId'
  | 'ringSettings'
  | 'initialPositions'
  | 'plugboardPairs'

export interface DecryptionMission {
  readonly id: MissionId
  readonly level: MissionLevel
  readonly title: string
  readonly objective: string
  readonly ciphertext: string
  readonly expectedPlaintext: string
  readonly config: MachineConfig
  readonly focus: string
  readonly hints: readonly string[]
  readonly explanation: string
  readonly disclosedConfigFields: readonly MissionConfigField[]
}

export interface MissionCiphertextValidation {
  readonly missionId: MissionId
  readonly expected: string
  readonly generated: string
  readonly valid: boolean
}

const fromLetters = (letters: string): readonly [number, number, number] => {
  if (letters.length !== 3) {
    throw new Error('ローター位置は3文字で指定してください。')
  }

  const positions = [...letters].map((letter) => letter.charCodeAt(0) - 65)
  if (positions.some((position) => position < 0 || position > 25)) {
    throw new Error('ローター位置にはA〜Zを指定してください。')
  }

  return [positions[0]!, positions[1]!, positions[2]!]
}

export const DECRYPTION_MISSIONS: readonly DecryptionMission[] = [
  {
    id: 'basic-order',
    level: 1,
    title: 'MISSION 01 / ローター順と開始位置',
    objective: '指定されたローターを左から I・II・III の順に取り付け、開始位置 BLA から暗号文を入力して平文を特定してください。',
    ciphertext: 'ANKY',
    expectedPlaintext: 'CODE',
    config: {
      rotorIds: ['I', 'II', 'III'],
      reflectorId: 'B',
      ringSettings: fromLetters('AAA'),
      initialPositions: fromLetters('BLA'),
      plugboardPairs: [],
    },
    focus: 'ローターの左右順と初期位置は、最初の文字を処理する前に一致させます。',
    hints: [
      'ローター欄は左・中・右の順です。I・II・IIIをその順に選択します。',
      'リング設定AAAと初期位置BLAは別の設定です。窓位置だけをBLAへ変更します。',
    ],
    explanation: 'ローター順I-II-III、反転ローターB、リングAAA、初期位置BLAでANKYを処理するとCODEへ戻ります。同じ設定でCODEを処理した結果もANKYです。',
    disclosedConfigFields: ['rotorIds', 'reflectorId', 'ringSettings', 'initialPositions', 'plugboardPairs'],
  },
  {
    id: 'plugboard',
    level: 2,
    title: 'MISSION 02 / プラグボード',
    objective: '10組のプラグを重複なく接続し、暗号文を復号してください。入力側と出力側の両方で交換される文字を追跡します。',
    ciphertext: 'HODFDF',
    expectedPlaintext: 'SECRET',
    config: {
      rotorIds: ['II', 'IV', 'V'],
      reflectorId: 'C',
      ringSettings: fromLetters('AAA'),
      initialPositions: fromLetters('KEY'),
      plugboardPairs: [
        ['A', 'T'],
        ['B', 'L'],
        ['D', 'F'],
        ['G', 'J'],
        ['H', 'M'],
        ['N', 'W'],
        ['O', 'P'],
        ['Q', 'Y'],
        ['R', 'Z'],
        ['V', 'X'],
      ],
    },
    focus: 'プラグボードは同じ相互交換を信号経路の入口と出口で行います。',
    hints: [
      '接続は AT BL DF GJ HM NW OP QY RZ VX です。1文字は1組にだけ使用できます。',
      'ローター順はII-IV-V、反転ローターC、リングAAA、初期位置KEYです。暗号文の先頭から入力します。',
    ],
    explanation: '指定された10組はそれぞれ双方向の交換です。入口の交換、ローターと反転ローター、出口の交換をすべて通したHODFDFはSECRETへ戻ります。',
    disclosedConfigFields: ['rotorIds', 'reflectorId', 'ringSettings', 'initialPositions', 'plugboardPairs'],
  },
  {
    id: 'ring-double-step',
    level: 3,
    title: 'MISSION 03 / リングとダブルステップ',
    objective: 'リング設定BDFと開始位置ADVを混同せず設定し、最初の2回の入力で起きる中ローターの連続回転を観察して復号してください。',
    ciphertext: 'KLTZGZ',
    expectedPlaintext: 'SIGNAL',
    config: {
      rotorIds: ['I', 'II', 'III'],
      reflectorId: 'B',
      ringSettings: fromLetters('BDF'),
      initialPositions: fromLetters('ADV'),
      plugboardPairs: [],
    },
    focus: 'リング設定は配線に対する文字環のずれ、初期位置は入力開始前の窓表示です。',
    hints: [
      '右ローターIIIは開始時Vにあり、最初の入力で中ローターをDからEへ送ります。',
      '次の入力前には中ローターIIがノッチ位置Eにあるため、左ローターと中ローターが進みます。中ローターは2回続けて進みます。',
      'ローター順I-II-III、反転ローターB、リングBDF、初期位置ADV、プラグなしです。',
    ],
    explanation: '初回は右ローターIIIのノッチVにより中ローターがDからEへ進みます。次回は中ローターII自身のノッチEにより左と中が進み、ダブルステップになります。この回転列とリングBDFを含む同一設定でKLTZGZを処理するとSIGNALへ戻ります。',
    disclosedConfigFields: ['rotorIds', 'reflectorId', 'ringSettings', 'initialPositions', 'plugboardPairs'],
  },
] as const

const joinResults = (engine: EnigmaEngine, mission: DecryptionMission): string =>
  engine.encodeText(mission.expectedPlaintext, mission.config).map((result) => result.output).join('')

export const generateMissionCiphertext = (
  engine: EnigmaEngine,
  mission: DecryptionMission,
): string => joinResults(engine, mission)

export const validateMissionCiphertexts = (
  engine: EnigmaEngine,
  missions: readonly DecryptionMission[] = DECRYPTION_MISSIONS,
): readonly MissionCiphertextValidation[] => missions.map((mission) => {
  const generated = generateMissionCiphertext(engine, mission)
  return {
    missionId: mission.id,
    expected: mission.ciphertext,
    generated,
    valid: generated === mission.ciphertext,
  }
})

export const normalizeMissionAnswer = (answer: string): string =>
  answer.toUpperCase().replace(/\s/g, '')

export const isCorrectMissionAnswer = (mission: DecryptionMission, answer: string): boolean =>
  normalizeMissionAnswer(answer) === mission.expectedPlaintext
