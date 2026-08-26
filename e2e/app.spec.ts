import { expect, test } from '@playwright/test'

test('既知ベクトルを暗号化し、同じ設定で復号できる', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('暗号機の内側')

  const input = page.getByLabel('複数文字をまとめて入力')
  await input.fill('AAAAA')
  await page.getByRole('button', { name: '処理', exact: true }).click()

  await expect(page.locator('.io-readout').getByText('BDZGO', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '復号で検証' }).click()
  await expect(page.getByText('元の入力列と一致しました。暗号化と復号は同じ変換です。')).toBeVisible()
  await expect(page.locator('.verification-result strong')).toHaveText('AAAAA')
})

test('工程操作、履歴、チュートリアル、ミッションを利用できる', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'A キー' }).click()
  await expect(page.getByText('1 / 12 工程')).toBeVisible()
  await expect(page.locator('.sim-rotor-window strong')).toHaveText(['A', 'A', 'A'])
  await page.getByRole('button', { name: '次の工程へ進む' }).click()
  await expect(page.getByText('2 / 12 工程')).toBeVisible()
  await expect(page.locator('.sim-rotor-window strong')).toHaveText(['A', 'A', 'B'])
  await page.keyboard.press('B')
  await expect(page.getByRole('button', { name: /2文字目、B から/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /1文字目、A から B/ })).toBeVisible()

  await page.getByRole('button', { name: '理解した・次へ' }).click()
  await expect(page.getByRole('heading', { name: '1文字の信号経路' })).toBeVisible()

  await page.getByLabel('復号した平文').fill('CODE')
  await page.getByRole('button', { name: '回答を確認' }).click()
  await expect(page.getByText(/正解です。暗号文は CODE/)).toBeVisible()

  await page.reload()
  await expect(page.getByLabel('1 / 6 完了')).toBeVisible()
  await expect(page.getByText('1 / 3 CLEARED')).toBeVisible()
  await page.getByRole('button', { name: '学習進捗をリセット' }).click()
  await expect(page.getByLabel('0 / 6 完了')).toBeVisible()
  await expect(page.getByText('0 / 3 CLEARED')).toBeVisible()
})

test('物理キーボード入力とモバイル幅での表示が成立する', async ({ page }, testInfo) => {
  await page.goto('./')
  await page.locator('body').press('A')
  await expect(page.locator('.io-readout').getByText('B', { exact: true })).toBeVisible()

  if (testInfo.project.name.includes('mobile')) {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(hasHorizontalOverflow).toBe(false)
    await expect(page.locator('.sim-signal-diagram__mobile-list')).toBeVisible()
  }
})

test('初見導線、内部12工程、詳細設定、ダブルステップを確認できる', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('暗号機の内側')
  await expect(page.getByRole('heading', { name: 'このアプリで学べること' })).toBeVisible()

  await page.getByRole('link', { name: 'まず1文字試す' }).click()
  await page.getByRole('button', { name: 'A キー' }).click()
  await page.getByRole('button', { name: '内部を見る' }).click()
  await expect(page.getByRole('heading', { name: '電流の12工程' })).toBeVisible()
  await expect(page.getByText('1 / 12', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: '詳細設定' }).click()
  await expect(page.getByRole('heading', { name: '詳細設定', exact: true })).toBeVisible()
  await expect(page.getByText('設定を変えると履歴とローター位置は初期化されます。')).toBeVisible()

  await page.getByRole('button', { name: /回転/ }).click()
  await expect(page.getByText('ADV', { exact: true })).toBeVisible()
  await expect(page.getByText('AEW', { exact: true })).toBeVisible()
  await expect(page.getByText('BFX', { exact: true })).toBeVisible()
})
