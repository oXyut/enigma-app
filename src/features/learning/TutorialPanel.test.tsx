import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TutorialPanel } from './TutorialPanel'

describe('TutorialPanel', () => {
  it('6段階を表示して完了後に次の段階へ進む', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<TutorialPanel onComplete={onComplete} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(6)
    expect(screen.getByRole('heading', { name: '部品と設定' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '理解した・次へ' }))

    expect(onComplete).toHaveBeenCalledWith('parts-and-settings')
    expect(screen.getByRole('heading', { name: '1文字の信号経路' })).toBeInTheDocument()
  })

  it('完了済みの次の段階から開始する', () => {
    render(<TutorialPanel completedIds={['parts-and-settings', 'single-letter-path']} />)
    expect(screen.getByRole('heading', { name: '反転と帰路' })).toBeInTheDocument()
    expect(screen.getByLabelText('2 / 6 完了')).toBeInTheDocument()
  })
})

