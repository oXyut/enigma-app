export type MachineMode = 'operate' | 'internal' | 'settings'

interface MachineModeSwitchProps {
  mode: MachineMode
  onModeChange: (mode: MachineMode) => void
}

const modes: readonly [MachineMode, string, string][] = [
  ['operate', '操作する', '外観'],
  ['internal', '内部を見る', '信号'],
  ['settings', '詳細設定', '鍵'],
]

export function MachineModeSwitch({ mode, onModeChange }: MachineModeSwitchProps) {
  return (
    <div className="machine-mode-switch" role="group" aria-label="模型の表示モード">
      {modes.map(([value, label, hint]) => (
        <button
          type="button"
          className={mode === value ? 'is-active' : undefined}
          key={value}
          onClick={() => onModeChange(value)}
          aria-pressed={mode === value}
        >
          <span>{label}</span><small>{hint}</small>
        </button>
      ))}
    </div>
  )
}
