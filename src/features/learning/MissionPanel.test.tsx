import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DECRYPTION_MISSIONS } from '../../content'
import { MissionPanel } from './MissionPanel'

describe('MissionPanel', () => {
  it('正しい復号結果を大文字・空白を正規化して受理する', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<MissionPanel onComplete={onComplete} />)

    await user.type(screen.getByLabelText('復号した平文'), 'co de')
    await user.click(screen.getByRole('button', { name: '回答を確認' }))

    expect(onComplete).toHaveBeenCalledWith('basic-order')
    expect(screen.getByText(/正解です/)).toHaveTextContent('CODE')
    expect(screen.getByText('解説')).toBeInTheDocument()
  })

  it('英字以外を理由つきで拒否する', async () => {
    const user = userEvent.setup()
    render(<MissionPanel />)

    await user.type(screen.getByLabelText('復号した平文'), 'CODE1')
    await user.click(screen.getByRole('button', { name: '回答を確認' }))

    expect(screen.getByText(/英字A〜Zだけ/)).toBeInTheDocument()
  })

  it('設定を親の実験台へ渡す', async () => {
    const user = userEvent.setup()
    const onLoadConfig = vi.fn()
    render(<MissionPanel onLoadConfig={onLoadConfig} />)

    await user.click(screen.getByRole('button', { name: 'この設定を実験台に読み込む' }))
    expect(onLoadConfig).toHaveBeenCalledWith(DECRYPTION_MISSIONS[0]!.config)
  })
})

