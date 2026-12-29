import { readFile } from 'node:fs/promises'

import { test, expect, type Page, type Download } from '@playwright/test'

// All names and numbers are made up.
const contacts = (number: string) =>
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:Ada Example',
    `TEL:${number}`,
    'TEL:080312345',
    'END:VCARD',
    '',
  ].join('\r\n')

const file = {
  name: 'made-up.vcf',
  mimeType: 'text/vcard',
  buffer: Buffer.from(contacts('0803 123 4567')),
}

const picker = (page: Page) => page.locator('input[type=file]')
const downloadButton = (page: Page) => page.getByRole('button', { name: 'Download' })

async function expectFixedFile(download: Download) {
  expect(download.suggestedFilename()).toBe('made-up_fixed.vcf')
  expect(await readFile(await download.path(), 'utf8')).toBe(contacts('+2348031234567'))
}

test('fixes a file and downloads it', async ({ page }) => {
  await page.goto('/')
  await picker(page).setInputFiles(file)

  await expect(page.locator('.changes tbody')).toContainText('+2348031234567')
  await expect(page.locator('.review tbody')).toContainText('080312345')

  const download = page.waitForEvent('download')
  await downloadButton(page).click()
  await expectFixedFile(await download)
})

test('works offline and sends no requests after loading', async ({ page, context }) => {
  await page.goto('/')
  const requests: string[] = []
  context.on('request', (request) => {
    // The download itself is a local blob, not a network request.
    if (!request.url().startsWith('blob:')) requests.push(request.url())
  })
  await context.setOffline(true)

  await picker(page).setInputFiles(file)
  const download = page.waitForEvent('download')
  await downloadButton(page).click()
  await expectFixedFile(await download)

  expect(requests).toEqual([])
})

test('stores nothing and logs nothing', async ({ page }) => {
  const messages: string[] = []
  page.on('console', (message) => messages.push(message.text()))
  await page.goto('/')
  await picker(page).setInputFiles(file)
  await expect(downloadButton(page)).toBeVisible()

  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
    cookies: document.cookie,
  }))

  expect(stored).toEqual({ local: 0, session: 0, databases: 0, cookies: '' })
  expect(messages).toEqual([])
})

test('can be used with only the keyboard', async ({ page, browserName }) => {
  // Safari on a Mac moves between buttons and links with Option+Tab.
  // eslint-disable-next-line playwright/no-conditional-in-test
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.goto('/')

  await page.keyboard.press(tab)
  await expect(picker(page)).toBeFocused()
  const chooser = page.waitForEvent('filechooser')
  await page.keyboard.press('Enter')
  await (await chooser).setFiles(file)
  await expect(downloadButton(page)).toBeVisible()

  await picker(page).focus()
  await page.keyboard.press(tab)
  await expect(page.getByRole('button', { name: 'Clear file' })).toBeFocused()
  await page.keyboard.press(tab)
  await expect(page.getByRole('link', { name: '1 to check by hand' })).toBeFocused()
  await page.keyboard.press(tab)
  await expect(downloadButton(page)).toBeFocused()

  const download = page.waitForEvent('download')
  await page.keyboard.press('Enter')
  await expectFixedFile(await download)
})

test('keeps the download in reach on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  const cards = contacts('0803 123 4567').repeat(60)
  await picker(page).setInputFiles({ ...file, buffer: Buffer.from(cards) })

  // Once the results are on screen, the bar stays there however far you scroll.
  for (const row of [0, 30, 59]) {
    await page.locator('.changes tbody tr').nth(row).scrollIntoViewIfNeeded()
    await expect(downloadButton(page)).toBeInViewport({ ratio: 1 })
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('runs under a policy that blocks connections', async ({ page }) => {
  await page.addInitScript(() => {
    const blocked: string[] = []
    Object.assign(window, { blocked })
    document.addEventListener('securitypolicyviolation', (event) => {
      blocked.push(event.violatedDirective)
    })
  })
  const blocked = () => page.evaluate(() => (window as unknown as { blocked: string[] }).blocked)

  const response = await page.goto('/')
  expect(response?.headers()['content-security-policy']).toContain("connect-src 'none'")

  await picker(page).setInputFiles(file)
  const download = page.waitForEvent('download')
  await downloadButton(page).click()
  await expectFixedFile(await download)
  // Nothing the app needs is blocked...
  expect(await blocked()).toEqual([])

  // ...but an attempt to send data is.
  await page.evaluate(() => fetch('/', { method: 'POST', body: 'made up' }).catch(() => {}))
  await expect.poll(blocked).toContain('connect-src')
})
