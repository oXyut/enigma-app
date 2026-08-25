import type { MachineConfig, MachineState } from '../../domain/types'

export interface RotorWindowsProps {
  config: MachineConfig
  state: MachineState
  previousState?: MachineState
}

const slotNames = ['左', '中央', '右'] as const
const letter = (index: number) => String.fromCharCode(65 + index)

export function RotorWindows({ config, state, previousState }: RotorWindowsProps) {
  return (
    <section className="sim-rotor-windows" aria-label="ローター窓">
      {config.rotorIds.map((rotorId, index) => {
        const currentPosition = state.positions[index] ?? 0
        const currentRing = config.ringSettings[index] ?? 0
        const changed = previousState != null && previousState.positions[index] !== currentPosition
        return (
          <div className={`sim-rotor-window${changed ? ' is-stepped' : ''}`} key={`${index}-${rotorId}`}>
            <span className="sim-rotor-window__slot">{slotNames[index]} / Rotor {rotorId}</span>
            <strong aria-label={`${slotNames[index]}ローターの窓文字 ${letter(currentPosition)}`}>
              {letter(currentPosition)}
            </strong>
            <span className="sim-rotor-window__ring">Ring {letter(currentRing)}</span>
            {changed && <span className="sim-rotor-window__stepped">回転 ↑</span>}
          </div>
        )
      })}
    </section>
  )
}
