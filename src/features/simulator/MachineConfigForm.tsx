import { ALPHABET, type MachineConfig, type PlugboardPair, type ReflectorId, type RotorId, type RotorTuple } from '../../domain/types'

export interface MachineConfigFormProps {
  config: MachineConfig
  onChange: (config: MachineConfig) => void
  errors?: readonly string[]
  disabled?: boolean
  onReset?: () => void
}

const ROTORS: readonly RotorId[] = ['I', 'II', 'III', 'IV', 'V']
const REFLECTORS: readonly ReflectorId[] = ['B', 'C']
const slotNames = ['左', '中央', '右'] as const
const alphabet = [...ALPHABET]

function replaceTuple<T>(tuple: RotorTuple<T>, index: number, value: T): RotorTuple<T> {
  return tuple.map((item, itemIndex) => itemIndex === index ? value : item) as unknown as RotorTuple<T>
}

export function MachineConfigForm({ config, onChange, errors = [], disabled = false, onReset }: MachineConfigFormProps) {
  const updatePair = (index: number, pairIndex: number, value: string) => {
    const pairs = config.plugboardPairs.map((pair, itemIndex) => {
      if (itemIndex !== index) return pair
      const next = [...pair] as [string, string]
      next[pairIndex] = value
      return next as PlugboardPair
    })
    onChange({ ...config, plugboardPairs: pairs })
  }

  return (
    <fieldset className="sim-config" disabled={disabled} aria-describedby={errors.length ? 'sim-config-errors' : undefined}>
      <legend>機械設定</legend>
      <div className="sim-config__heading">
        <p>Walzenlage · Ringstellung · Grundstellung</p>
        {onReset && <button type="button" onClick={onReset}>標準設定に戻す</button>}
      </div>

      <div className="sim-config__rotor-grid">
        {slotNames.map((slot, index) => (
          <section key={slot} aria-labelledby={`sim-config-slot-${index}`}>
            <h3 id={`sim-config-slot-${index}`}>{slot}ローター</h3>
            <label>
              ローター
              <select
                value={config.rotorIds[index]}
                onChange={(event) => onChange({ ...config, rotorIds: replaceTuple(config.rotorIds, index, event.target.value as RotorId) })}
              >
                {ROTORS.map((rotor) => <option value={rotor} key={rotor}>{rotor}</option>)}
              </select>
            </label>
            <label>
              リング設定
              <select
                value={config.ringSettings[index]}
                onChange={(event) => onChange({ ...config, ringSettings: replaceTuple(config.ringSettings, index, Number(event.target.value)) })}
              >
                {alphabet.map((character, value) => <option value={value} key={character}>{character} · {String(value + 1).padStart(2, '0')}</option>)}
              </select>
            </label>
            <label>
              初期窓位置
              <select
                value={config.initialPositions[index]}
                onChange={(event) => onChange({ ...config, initialPositions: replaceTuple(config.initialPositions, index, Number(event.target.value)) })}
              >
                {alphabet.map((character, value) => <option value={value} key={character}>{character}</option>)}
              </select>
            </label>
          </section>
        ))}
      </div>

      <label className="sim-config__reflector">
        反転ローター（Umkehrwalze）
        <select value={config.reflectorId} onChange={(event) => onChange({ ...config, reflectorId: event.target.value as ReflectorId })}>
          {REFLECTORS.map((reflector) => <option value={reflector} key={reflector}>UKW {reflector}</option>)}
        </select>
      </label>

      <section className="sim-plugboard" aria-labelledby="sim-plugboard-title">
        <div className="sim-plugboard__heading">
          <div>
            <h3 id="sim-plugboard-title">プラグボード（Steckerbrett）</h3>
            <p>{config.plugboardPairs.length} / 10 組</p>
          </div>
          <button
            type="button"
            onClick={() => onChange({ ...config, plugboardPairs: [...config.plugboardPairs, ['A', 'B']] })}
            disabled={disabled || config.plugboardPairs.length >= 10}
          >
            接続を追加
          </button>
        </div>
        {config.plugboardPairs.length === 0 ? (
          <p className="sim-plugboard__empty">接続なし。信号は文字を変えずに通過します。</p>
        ) : (
          <ol className="sim-plugboard__pairs">
            {config.plugboardPairs.map((pair, index) => (
              <li key={index}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <label>
                  接点1
                  <select value={pair[0]} onChange={(event) => updatePair(index, 0, event.target.value)}>
                    {alphabet.map((character) => <option key={character}>{character}</option>)}
                  </select>
                </label>
                <span aria-hidden="true">↔</span>
                <label>
                  接点2
                  <select value={pair[1]} onChange={(event) => updatePair(index, 1, event.target.value)}>
                    {alphabet.map((character) => <option key={character}>{character}</option>)}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => onChange({ ...config, plugboardPairs: config.plugboardPairs.filter((_, itemIndex) => itemIndex !== index) })}
                  aria-label={`${pair[0]} と ${pair[1]} の接続を削除`}
                >
                  削除
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {errors.length > 0 && (
        <div id="sim-config-errors" className="sim-config__errors" role="alert">
          <strong>設定を確認してください</strong>
          <ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}
    </fieldset>
  )
}
