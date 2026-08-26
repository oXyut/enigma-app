import type { MachineConfig } from '../../domain/types'

interface RotorBankProps {
  config: MachineConfig
  state: { positions: readonly number[] }
  previousPositions?: readonly number[]
  activeComponent?: string
}

const slots = ['左', '中央', '右'] as const
const letter = (index: number) => String.fromCharCode(65 + index)

export function RotorBank({ config, state, previousPositions, activeComponent }: RotorBankProps) {
  return (
    <section className="machine-rotors" aria-label="ローター窓、左・中央・右">
      <div className="machine-part-heading"><span>ROTOR WINDOWS</span><small>キー入力前に右から回転</small></div>
      <div className="machine-rotors__bank">
        {config.rotorIds.map((rotorId, index) => {
          const position = state.positions[index] ?? 0
          const previous = previousPositions?.[index]
          const changed = previous !== undefined && previous !== position
          const isActive = activeComponent === 'rotors' || activeComponent === `rotor-${rotorId}`
          return (
            <article className={`machine-rotor${isActive ? ' is-active' : ''}${changed ? ' is-stepped' : ''}`} key={`${slots[index]}-${rotorId}`}>
              <span className="machine-rotor__slot">{slots[index]} / {rotorId}</span>
              <div className="machine-rotor__window sim-rotor-window">
                <strong className="machine-rotor__window-letter" aria-label={`${slots[index]}ローターの窓文字 ${letter(position)}`}>{letter(position)}</strong>
              </div>
              <span className="machine-rotor__ring">RING {letter(config.ringSettings[index] ?? 0)}</span>
              {changed && <span className="machine-rotor__motion">回転 ↑</span>}
              {isActive && <span className="machine-part-marker">現在</span>}
            </article>
          )
        })}
      </div>
      <p className="machine-rotors__readout">窓位置 <strong>{state.positions.map(letter).join(' · ')}</strong></p>
    </section>
  )
}
