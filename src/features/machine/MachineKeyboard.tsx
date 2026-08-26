const rows = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'] as const

interface MachineKeyboardProps {
  onKey: (letter: string) => void
  activeLetter?: string | null
  disabled?: boolean
}

export function MachineKeyboard({ onKey, activeLetter = null, disabled = false }: MachineKeyboardProps) {
  return (
    <section className="machine-keyboard" aria-label="Enigma QWERTZ配列キーボード">
      <div className="machine-part-heading"><span>KEYBOARD / EINGABE</span><small>画面キーで入力</small></div>
      <div className="machine-keyboard__rows">
        {rows.map((row) => (
          <div className="machine-keyboard__row" key={row}>
            {[...row].map((character) => (
              <button
                type="button"
                className={`machine-key${character === activeLetter ? ' is-active' : ''}`}
                key={character}
                onClick={() => onKey(character)}
                disabled={disabled}
                aria-label={`${character} キー`}
                aria-pressed={character === activeLetter}
              >
                <span>{character}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
