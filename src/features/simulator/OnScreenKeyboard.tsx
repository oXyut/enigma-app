import { ALPHABET } from '../../domain/types'

export interface OnScreenKeyboardProps {
  onKey: (letter: string) => void
  activeLetter?: string | null
  disabled?: boolean
}

const rows = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'] as const

export function OnScreenKeyboard({ onKey, activeLetter = null, disabled = false }: OnScreenKeyboardProps) {
  return (
    <div className="sim-keyboard" role="group" aria-label="Enigma 画面キーボード">
      {rows.map((row) => (
        <div className="sim-keyboard__row" key={row}>
          {[...row].filter((character) => ALPHABET.includes(character)).map((character) => (
            <button
              type="button"
              key={character}
              className={character === activeLetter ? 'is-active' : undefined}
              onClick={() => onKey(character)}
              disabled={disabled}
              aria-label={`${character} キー`}
            >
              {character}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
