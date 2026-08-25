import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_CONFIG, type EncodingResult } from '../../domain/types'
import {
  EncodingHistory,
  MachineConfigForm,
  OnScreenKeyboard,
  RotorWindows,
  SignalDiagram,
  TraceControls,
} from '.'

const result: EncodingResult = {
  input: 'A',
  output: 'B',
  previousState: { positions: [0, 0, 0] },
  nextState: { positions: [0, 0, 1] },
  trace: [
    { phase: 'input', direction: 'none', component: 'KEY', label: 'キー A を押す', input: 'A', output: 'A', positions: [0, 0, 0] },
    { phase: 'step', direction: 'none', component: 'ROTORS', label: '右ローターが回転', input: 'A', output: 'A', positions: [0, 0, 1] },
    { phase: 'rotor-forward', direction: 'forward', component: 'III', label: '右ローター往路', input: 'A', output: 'C', positions: [0, 0, 1] },
    { phase: 'reflector', direction: 'reverse', component: 'UKW B', label: '反転ローター', input: 'C', output: 'D', positions: [0, 0, 1] },
    { phase: 'lamp', direction: 'reverse', component: 'LAMP', label: 'ランプ B が点灯', input: 'B', output: 'B', positions: [0, 0, 1] },
  ],
}

describe('SignalDiagram', () => {
  it('現在までの工程と往路・復路の非色覚依存の凡例を表示する', () => {
    render(<SignalDiagram result={result} activeStepIndex={2} />)

    expect(screen.getByText('往路・実線 →')).toBeInTheDocument()
    expect(screen.getByText('復路・破線 ←')).toBeInTheDocument()
    expect(screen.getByText('工程 3 / 5')).toBeInTheDocument()
    expect(screen.getByLabelText(/現在は 右ローター往路/)).toBeInTheDocument()
    expect(screen.getByText(/工程 3、右ローター往路/)).toBeInTheDocument()
  })

  it('結果がない場合は入力案内を表示する', () => {
    render(<SignalDiagram result={null} activeStepIndex={0} />)
    expect(screen.getByText(/文字を入力すると/)).toBeInTheDocument()
  })
})

describe('TraceControls', () => {
  it('工程移動、再生、一括完了、速度変更を通知する', async () => {
    const user = userEvent.setup()
    const onPrevious = vi.fn()
    const onNext = vi.fn()
    const onTogglePlay = vi.fn()
    const onComplete = vi.fn()
    const onSpeedChange = vi.fn()

    render(
      <TraceControls
        activeStepIndex={1}
        totalSteps={5}
        isPlaying={false}
        speed={1}
        onPrevious={onPrevious}
        onNext={onNext}
        onTogglePlay={onTogglePlay}
        onComplete={onComplete}
        onSpeedChange={onSpeedChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: /戻る/ }))
    await user.click(screen.getByRole('button', { name: /次の工程/ }))
    await user.click(screen.getByRole('button', { name: /自動再生/ }))
    await user.click(screen.getByRole('button', { name: '一括完了' }))
    await user.click(screen.getByRole('radio', { name: '2倍' }))

    expect(onPrevious).toHaveBeenCalledOnce()
    expect(onNext).toHaveBeenCalledOnce()
    expect(onTogglePlay).toHaveBeenCalledOnce()
    expect(onComplete).toHaveBeenCalledOnce()
    expect(onSpeedChange).toHaveBeenCalledWith(2)
    expect(screen.getByText('2 / 5 工程')).toBeInTheDocument()
  })

  it('最終工程では前進操作を無効にする', () => {
    render(
      <TraceControls
        activeStepIndex={4}
        totalSteps={5}
        isPlaying={false}
        speed={1}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
        onTogglePlay={vi.fn()}
        onComplete={vi.fn()}
        onSpeedChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: /次の工程/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /自動再生/ })).toBeDisabled()
  })
})

describe('machine controls', () => {
  it('回転したローター窓を明示する', () => {
    render(<RotorWindows config={DEFAULT_CONFIG} state={result.nextState} previousState={result.previousState} />)
    expect(screen.getByLabelText('右ローターの窓文字 B')).toBeInTheDocument()
    expect(screen.getByText('回転 ↑')).toBeInTheDocument()
  })

  it('画面キーボードの文字を通知する', async () => {
    const user = userEvent.setup()
    const onKey = vi.fn()
    render(<OnScreenKeyboard onKey={onKey} activeLetter="A" />)
    await user.click(screen.getByRole('button', { name: 'A キー' }))
    expect(onKey).toHaveBeenCalledWith('A')
    expect(screen.getByRole('button', { name: 'A キー' })).toHaveClass('is-active')
  })

  it('履歴の選択と取消を通知する', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onUndo = vi.fn()
    render(<EncodingHistory entries={[result]} activeIndex={0} onSelect={onSelect} onUndo={onUndo} />)

    await user.click(screen.getByRole('button', { name: /1文字目/ }))
    await user.click(screen.getByRole('button', { name: '最後の文字を取り消す' }))
    expect(onSelect).toHaveBeenCalledWith(0)
    expect(onUndo).toHaveBeenCalledOnce()
  })

  it('設定変更を新しい MachineConfig として通知し、検証エラーを表示する', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<MachineConfigForm config={DEFAULT_CONFIG} onChange={onChange} errors={['ローターを重複して選択できません。']} />)

    await user.selectOptions(screen.getAllByLabelText('ローター')[0]!, 'V')
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ rotorIds: ['V', 'II', 'III'] }))
    expect(screen.getByRole('alert')).toHaveTextContent('ローターを重複して選択できません。')
  })
})
