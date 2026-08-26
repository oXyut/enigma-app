import type { PlugboardPair } from '../../domain/types'

interface PlugboardProps {
  pairs: readonly PlugboardPair[]
  activeComponent?: string
  activeInput?: string
  activeOutput?: string
}

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function Plugboard({ pairs, activeComponent, activeInput, activeOutput }: PlugboardProps) {
  const connected = new Map<string, string>()
  pairs.forEach(([first, second]) => {
    connected.set(first, second)
    connected.set(second, first)
  })
  const activeLetters = activeComponent === 'plugboard' ? new Set([activeInput, activeOutput]) : new Set<string>()

  return (
    <section className={`machine-plugboard${activeComponent === 'plugboard' ? ' is-active' : ''}`} aria-label="プラグボード">
      <div className="machine-part-heading"><span>PLUGBOARD / STECKERBRETT</span><small>{pairs.length ? `${pairs.length}組を接続中` : '接続なし'}</small></div>
      <div className="machine-plugboard__jacks" aria-label="プラグボードの端子">
        {[...alphabet].map((character) => {
          const paired = connected.get(character)
          const isActive = activeLetters.has(character)
          return (
            <div className={`machine-jack${paired ? ' is-connected' : ''}${isActive ? ' is-active' : ''}`} key={character} aria-label={`${character}端子${paired ? `、${paired}と接続` : ''}${isActive ? '、現在の信号' : ''}`}>
              <i aria-hidden="true" />
              <b>{character}</b>
              {paired && <span aria-hidden="true">↔{paired}</span>}
            </div>
          )
        })}
      </div>
      <p className="machine-plugboard__caption">左右の端子は同じ交換接続。<span aria-hidden="true">↔</span> が現在の組です。</p>
    </section>
  )
}
