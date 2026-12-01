import { test, expect } from '@playwright/test'
import { uniqueProjectName, projectRow } from './unique_project.mjs'

// Every row on /projects leads with a tile: the project's first letter in the
// serif italic over a colored wash, in both themes.

async function createProject(page, name) {
  await page.locator('#new-project-button').click()
  await page.locator('.ts-dialog input[name="name"]').fill(name)
  await page.locator('.ts-dialog button[type="submit"]').click()
  await expect(page.locator('.ts-dialog')).not.toBeVisible()
}

test('project rows show a serif italic initial on a colored tile', async ({ page }) => {
  const latin = uniqueProjectName('thesis icon')
  const cyrillic = uniqueProjectName('тест иконки')
  await page.goto('/projects')
  await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })
  await createProject(page, latin)
  await createProject(page, cyrillic)

  for (const [name, letter] of [[latin, 'T'], [cyrillic, 'Т']]) {
    const icon = projectRow(page, name).locator('.ts-project-icon')
    await expect(icon).toHaveText(letter)
    const style = await icon.evaluate((el) => {
      const cs = getComputedStyle(el)
      return { font: cs.fontStyle, image: cs.backgroundImage, width: el.getBoundingClientRect().width }
    })
    expect(style.font).toBe('italic')
    expect(style.image).toContain('gradient')
    expect(style.width).toBe(40)
  }

  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  const icon = projectRow(page, latin).locator('.ts-project-icon')
  const [fg, image] = await icon.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundImage])
  expect(image).toContain('gradient')
  // Light letter on the dark wash.
  expect(fg).toMatch(/oklch\(0\.9/)
})
