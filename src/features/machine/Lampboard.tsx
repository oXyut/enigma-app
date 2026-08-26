const rows = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'] as const

interface LampboardProps {
  activeLetter: string | null | undefined
  activeComponent?: string
}

export function Lampboard({ activeLetter, activeComponent }: LampboardProps) {
  return (
    <section className={`machine-lampboard${activeComponent === 'lampboard' ? ' is-active' : ''}`} aria-label="ランプ盤">
      <div className="machine-part-heading"><span>LAMPBOARD / AUSGANG</span><small>{activeLetter ? `出力 ${activeLetter}` : '信号を待機中'}</small></div>
      <div className="machine-lampboard__rows">
        {rows.map((row) => (
          <div className="machine-lampboard__row" key={row}>
            {[...row].map((character) => (
              <span className={`machine-lamp${activeLetter === character ? ' is-lit' : ''}`} key={character} aria-label={`${character}ランプ${activeLetter === character ? ' 点灯' : ''}`}>
                <i aria-hidden="true" />
                <b>{character}</b>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
