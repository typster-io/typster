import { test, expect } from '@playwright/test'
import { uniqueProjectName, projectRow } from './unique_project.mjs'

// Every row on /projects leads with a tile: the name's first letter in the
// serif italic on a flat palette color. The whole row, tile included, opens
// the project.

async function createProject(page, name) {
  await page.locator('#new-project-button').click()
  await page.locator('.ts-dialog input[name="name"]').fill(name)
  await page.locator('.ts-dialog button[type="submit"]').click()
  await expect(page.locator('.ts-dialog')).not.toBeVisible()
}

const tileStyle = (icon) =>
  icon.evaluate((el) => {
    const cs = getComputedStyle(el)
    return {
      font: cs.fontStyle,
      family: cs.fontFamily,
      image: cs.backgroundImage,
      bg: cs.backgroundColor,
      fg: cs.color,
      width: el.getBoundingClientRect().width
    }
  })

test('project rows show a serif italic initial on a flat colored tile', async ({ page }) => {
  const latin = uniqueProjectName('thesis icon')
  const cyrillic = uniqueProjectName('тест иконки')
  await page.goto('/projects')
  await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })
  await createProject(page, latin)
  await createProject(page, cyrillic)

  for (const [name, letter] of [[latin, 'T'], [cyrillic, 'Т']]) {
    const icon = projectRow(page, name).locator('.ts-project-icon')
    await expect(icon).toHaveText(letter)
    const style = await tileStyle(icon)
    expect(style.font).toBe('italic')
    expect(style.image).toBe('none')
    expect(style.bg).toMatch(/^oklch\(/)
    expect(style.width).toBe(40)
  }

  // A leading emoji is shown as itself, upright.
  const emojiName = uniqueProjectName('🦊 fox notes')
  await createProject(page, emojiName)
  const emoji = projectRow(page, emojiName).locator('.ts-project-icon')
  await expect(emoji).toHaveText('🦊')
  expect((await tileStyle(emoji)).font).toBe('normal')

  // Cyrillic has its own italic face instead of falling back to Times.
  expect(await page.evaluate(() => document.fonts.check('italic 23px "Cormorant Cyrillic"', 'Т'))).toBe(true)
  await page.evaluate(() => document.fonts.load('italic 23px "Cormorant Cyrillic"', 'Т'))
  expect(await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Cormorant Cyrillic') && f.status === 'loaded'))).toBe(true)

  // Dark theme keeps a readable letter on every tile kind.
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  const dark = await tileStyle(projectRow(page, latin).locator('.ts-project-icon'))
  expect(dark.image).toBe('none')
  expect(dark.fg).not.toBe(dark.bg)
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))

  // Hovering the row tints it; clicking the tile opens the project.
  const row = projectRow(page, latin)
  const before = await row.evaluate((el) => getComputedStyle(el).backgroundColor)
  await row.locator('.ts-project-icon').hover({ force: true })
  await expect.poll(() => row.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before)
  await row.locator('.ts-project-icon').click({ force: true })
  await expect(page).toHaveURL(/\/projects\/.+\/edit/)
})

test('the first project row has a single rule above it', async ({ page }) => {
  await page.goto('/projects')
  await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })
  await createProject(page, uniqueProjectName('rule check a'))
  await createProject(page, uniqueProjectName('rule check b'))

  const tops = await page.locator('.ts-list__row').evaluateAll((rows) =>
    rows.map((el) => getComputedStyle(el).borderTopWidth)
  )
  expect(tops[0]).toBe('1px')
  expect(tops.slice(1).every((w) => w === '0px')).toBe(true)
})
