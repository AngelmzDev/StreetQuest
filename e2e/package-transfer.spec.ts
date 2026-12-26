import { expect, test } from '@playwright/test'

test('exports and imports real Madrid offline', async ({ page, context }, testInfo) => {
  test.setTimeout(90_000)
  await page.goto('/')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Explorar Madrid' }).click()
  await expect(page.getByRole('heading', { name: 'Madrid', level: 1 })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByRole('radio', { name: 'Estudio', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'Mapa detallado' })).toBeDisabled()
  await page.locator('select').selectOption({ index: 1 })
  if (process.env.STREETQUEST_SCREENSHOTS) {
    await page.screenshot({ path: `${process.env.STREETQUEST_SCREENSHOTS}/app-map.png`, fullPage: true })
  }
  await expect(page.getByRole('checkbox', { name: 'Edificios' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Adivina la calle' }).click()
  if (process.env.STREETQUEST_SCREENSHOTS) {
    await page.screenshot({ path: `${process.env.STREETQUEST_SCREENSHOTS}/app-game.png`, fullPage: true })
  }
  await page.getByRole('button', { name: 'Saltar' }).click()
  await page.getByRole('button', { name: 'Salir del juego' }).click()
  await page.getByRole('button', { name: /volver a municipios/i }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar Madrid' }).click()
  const file = testInfo.outputPath('madrid.json')
  await (await download).saveAs(file)
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Eliminar Madrid' }).click()
  await expect(page.getByRole('button', { name: 'Abrir Madrid' })).toHaveCount(0)
  await page.getByLabel('Abrir un paquete municipal (.json)').setInputFiles(file)
  await expect(page.getByText('Madrid se ha importado correctamente.')).toBeVisible()
  await page.getByRole('button', { name: 'Abrir Madrid' }).click()
  await expect(page.getByRole('radio', { name: 'Estudio', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'Mapa detallado' })).toBeDisabled()
})
