interface ReflectorPanelProps {
  reflectorId: string
  active?: boolean
}

export function ReflectorPanel({ reflectorId, active = false }: ReflectorPanelProps) {
  return (
    <section className={`machine-reflector${active ? ' is-active' : ''}`} aria-label={`反転ローター${reflectorId}`}>
      <div className="machine-part-heading"><span>REFLECTOR / UMKEHRWALZE</span><small>反転ローター {reflectorId}</small></div>
      <div className="machine-reflector__core" aria-hidden="true"><i /><strong>{reflectorId}</strong><i /></div>
      {active && <span className="machine-reflector__marker">現在の接点 ↔</span>}
    </section>
  )
}
