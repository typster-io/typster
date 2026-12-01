import { test, expect } from '@playwright/test'
import { uniqueProjectName, projectRow } from './unique_project.mjs'

// File tree rows read as separate targets: the open file is a tinted, bordered
// box, a hovered row gets its own box, and files inside a folder hang off a
// guide line under the folder's chevron.

async function openNewProject(page, name) {
  const unique = uniqueProjectName(name)
  await page.goto('/projects')
  await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })
  await page.locator('#new-project-button').click()
  await page.locator('.ts-dialog input[name="name"]').fill(unique)
  await page.locator('.ts-dialog button[type="submit"]').click()
  await expect(page.locator('.ts-dialog')).not.toBeVisible()
  await projectRow(page, unique).getByRole('link', { name: 'Open' }).click()
  await expect(page).toHaveURL(/\/projects\/.+\/edit/)
}

async function addFile(page, path) {
  await page.locator('#create-main-file-button').click()
  const draft = page.locator('#new-file-form input[name="path"]')
  await expect(draft).toBeVisible()
  await draft.fill(path)
  await draft.press('Enter')
  await expect(page.locator('#file-tree-main').getByText(path.split('/').pop(), { exact: true })).toBeVisible()
}

const box = (row) =>
  row.evaluate((el) => {
    const cs = getComputedStyle(el)
    return { border: cs.borderTopColor, bg: cs.backgroundColor, guides: cs.backgroundSize }
  })

test('the open file, hovered rows and folder contents are visibly marked', async ({ page }) => {
  await openNewProject(page, 'Tree rows E2E')
  await addFile(page, 'main.typ')
  await addFile(page, 'chapters/intro.typ')
  await addFile(page, 'chapters/method.typ')

  const tree = page.locator('#file-tree-main')
  const row = (name) => tree.locator('.ts-tree__item').filter({ hasText: name })

  await row('main.typ').locator('.ts-tree__open').click()
  await expect(row('main.typ')).toHaveClass(/is-active/)
  const active = await box(row('main.typ'))
  expect(active.border).not.toBe('rgba(0, 0, 0, 0)')
  expect(active.bg).not.toBe('rgba(0, 0, 0, 0)')

  const idle = await box(row('method.typ'))
  expect(idle.border).toBe('rgba(0, 0, 0, 0)')
  await row('method.typ').hover()
  await expect.poll(async () => (await box(row('method.typ'))).border).not.toBe('rgba(0, 0, 0, 0)')

  // One guide per folder level: none at the root, one 14px track inside chapters/.
  expect((await box(row('main.typ'))).guides).toMatch(/^0px/)
  expect((await box(row('intro.typ'))).guides).toMatch(/^14px/)
  await expect(tree.locator('.ts-tree__dir').filter({ hasText: 'chapters' }).locator('.ts-tree__ficon svg')).toBeVisible()
})
