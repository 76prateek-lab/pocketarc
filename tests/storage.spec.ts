import { expect, test } from '@playwright/test'
import { disablePublicCatalog } from './catalogTestUtils'

test.beforeEach(async ({ page }) => disablePublicCatalog(page))

test('exports, clears, and restores a validated local backup', async ({ page }) => {
  await page.goto('/app')
  await page.locator('input[accept=".gba"]').setInputFiles({ name: 'backup-demo.gba', mimeType: 'application/octet-stream', buffer: Buffer.from('backup-rom') })
  await expect(page.getByText('Added to your shelf')).toBeVisible()
  await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open('PocketGBADB'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error) })
    const game = await new Promise<{ id: string }>((resolve, reject) => { const request = database.transaction('games').objectStore('games').getAll(); request.onsuccess = () => resolve(request.result[0]); request.onerror = () => reject(request.error) })
    await new Promise<void>((resolve, reject) => { const request = database.transaction('saves', 'readwrite').objectStore('saves').put({ id: 'backup-save', gameId: game.id, data: new TextEncoder().encode('progress').buffer, updatedAt: Date.now() }); request.onsuccess = () => resolve(); request.onerror = () => reject(request.error) })
  })
  await page.goto('/storage')
  await expect(page).toHaveURL(/\/app\/saves$/)
  await expect(page.getByRole('heading', { name: 'On this device' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Backup Demo' })).toContainText('Cartridge save, 8 B')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download backup' }).click()
  const download = await downloadPromise; const backupPath = await download.path(); expect(backupPath).toBeTruthy()

  await page.getByRole('button', { name: 'Delete everything' }).click()
  const deleteDialog = page.getByRole('dialog', { name: 'Delete everything?' })
  await expect(deleteDialog.getByRole('button', { name: 'Delete everything' })).toBeDisabled()
  await deleteDialog.getByRole('textbox', { name: 'Type DELETE to confirm' }).fill('DELETE')
  const deleteButton = deleteDialog.getByRole('button', { name: 'Delete everything' })
  await expect(deleteButton).toBeEnabled()
  await deleteButton.click({ force: true })
  await expect(page.getByText('Everything PocketArc kept in this browser is deleted.')).toBeVisible()

  await page.locator('input[accept*="application/zip"]').setInputFiles(backupPath!)
  const restoreDialog = page.getByRole('dialog', { name: 'Restore this backup?' })
  await expect(restoreDialog.getByText('Cartridge saves').locator('..')).toContainText('1')
  const restoreButton = restoreDialog.getByRole('button', { name: 'Restore backup' })
  await expect(restoreButton).toBeEnabled()
  await restoreButton.click({ force: true })
  await expect(page.getByText('Restored 1 cartridge save and 0 save slots.')).toBeVisible()
  await page.goto('/app')
  await expect(page.getByLabel('Games on your shelf').getByRole('heading', { name: 'Backup Demo' })).toBeVisible()
})
