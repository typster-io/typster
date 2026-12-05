import { test, expect } from '@playwright/test'
import { uniqueProjectName, projectRow } from './unique_project.mjs'

// Format bar, soft wrap, preview navigation, and the embed's client-side
// controls (layout, file picker, copy, PDF download).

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
  await expect(page.locator('#editor-container .cm-content')).toBeVisible({ timeout: 10_000 })
}

async function replaceText(page, text) {
  const cm = page.locator('#editor-container .cm-content')
  await cm.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(text)
  await expect(page.locator('#save-status')).toHaveClass(/ts-savestat--saving/, { timeout: 8_000 })
  await expect(page.locator('#save-status')).toHaveClass(/ts-savestat--saved/, { timeout: 10_000 })
}

const lastLine = (page) =>
  page.locator('#editor-container .cm-line').last().textContent()

test.describe('editor tools', () => {
  test('list, comment and heading buttons toggle on the current line', async ({ page }) => {
    await openNewProject(page, 'Format toggles E2E')
    await addFile(page, 'main.typ')
    await replaceText(page, 'alpha')

    await page.locator('#format-enum').click()
    expect(await lastLine(page)).toBe('+ alpha')
    await page.locator('#format-enum').click()
    expect(await lastLine(page)).toBe('alpha')

    await page.locator('#format-comment').click()
    expect(await lastLine(page)).toBe('// alpha')
    await page.keyboard.press('ControlOrMeta+/')
    expect(await lastLine(page)).toBe('alpha')

    // Headings cycle = → == → === → plain.
    for (const expected of ['= alpha', '== alpha', '=== alpha', 'alpha']) {
      await page.locator('#format-heading').click()
      expect(await lastLine(page)).toBe(expected)
    }
  })

  test('the insert menu adds Typst snippets and closes', async ({ page }) => {
    await openNewProject(page, 'Insert menu E2E')
    await addFile(page, 'main.typ')
    const cm = page.locator('#editor-container .cm-content')

    await page.locator('#format-insert').click()
    const menu = page.locator('#format-insert-menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem')).toHaveCount(7)
    await expect(page.locator('#insert-table')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('#insert-figure')).toBeFocused()

    await page.locator('#insert-footnote').click()
    await expect(menu).toBeHidden()
    await expect(cm).toContainText('#footnote[Note]')
  })

  test('soft wrap is on by default, toggles, and is remembered', async ({ page }) => {
    await openNewProject(page, 'Soft wrap E2E')
    await addFile(page, 'main.typ')
    await replaceText(page, 'word '.repeat(120))

    const toggle = page.locator('#wrap-toggle button')
    const scroller = page.locator('#editor-container .cm-scroller')
    const overflows = () => scroller.evaluate((el) => el.scrollWidth > el.clientWidth + 1)

    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(await overflows()).toBe(false)

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(await overflows()).toBe(true)

    await page.reload()
    await expect(page.locator('#editor-container .cm-content')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('#wrap-toggle button')).toHaveAttribute('aria-pressed', 'false')

    await page.locator('#editor-container .cm-content').click()
    await page.keyboard.press('Alt+z')
    await expect(page.locator('#wrap-toggle button')).toHaveAttribute('aria-pressed', 'true')
  })

  test('the preview counts pages, jumps between them, and zooms', async ({ page }) => {
    test.setTimeout(60_000)
    await openNewProject(page, 'Preview pages E2E')
    await addFile(page, 'main.typ')
    await replaceText(page, '= Long\n#lorem(1600)\n')

    const nav = page.locator('#preview-nav')
    const label = nav.locator('[data-page-label]')
    await expect(label).toHaveText(/^1 \/ [3-9]$/, { timeout: 20_000 })
    await expect(nav.locator('[data-page="prev"]')).toBeDisabled()

    await nav.locator('[data-page="next"]').click()
    await expect(label).toHaveText(/^2 \//)

    await page.locator('#preview-container').focus()
    await page.keyboard.press('End')
    const count = (await label.textContent()).split('/')[1].trim()
    await expect(label).toHaveText(`${count} / ${count}`)
    await expect(nav.locator('[data-page="next"]')).toBeDisabled()

    const zoom = nav.locator('[data-zoom-label]')
    const before = parseInt(await zoom.textContent(), 10)
    await nav.locator('[data-zoom="in"]').click()
    await expect.poll(async () => parseInt(await zoom.textContent(), 10)).toBeGreaterThan(before)
    await nav.locator('[data-zoom="reset"]').click()
    await expect(zoom).toHaveText('100%')
    await nav.locator('[data-zoom="fit"]').click()
    await expect(nav.locator('[data-zoom="fit"]')).toHaveAttribute('aria-pressed', 'true')
  })

  test('the embed switches layout and files, copies, and downloads the PDF', async ({ page, context }) => {
    test.setTimeout(90_000)
    await openNewProject(page, 'Embed tools E2E')
    await addFile(page, 'main.typ')
    await replaceText(page, '= Embedded report\nBody text.\n')
    await addFile(page, 'notes.typ')
    await replaceText(page, '= Notes file\n')

    await page.locator('.ts-tb__share').click()
    const path = (await page.locator('.share-shell .link-box .path').textContent()).trim()
    const token = path.match(/key=([\w-]+)/)[1]

    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.setViewportSize({ width: 960, height: 600 })
    await page.goto(`/embed/${token}?file=main.typ`)
    const comp = page.locator('.share-public--embed .embed-comp')
    await expect(page.locator('#typst-svg-output')).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('#typst-svg-output')).toContainText('Embedded report')

    // Layout: split by default on a wide frame, then preview-only.
    await expect(page.locator('[data-embed-pane="split"]')).toHaveAttribute('aria-pressed', 'true')
    await page.locator('[data-embed-pane="preview"]').click()
    await expect(comp).toHaveAttribute('data-pane', 'preview')
    await expect(page.locator('.embed-source')).toBeHidden()
    await page.locator('[data-embed-pane="split"]').click()
    await expect(page.locator('.embed-source')).toBeVisible()

    // File picker: the source changes, the compiled document does not.
    await page.locator('#embed-file-button').click()
    await page.locator('[data-embed-file="notes.typ"]').click()
    await expect(page.locator('[data-embed-file-label]')).toHaveText('notes.typ')
    await expect(page.locator('.embed-source .cm-content')).toContainText('Notes file')
    await page.waitForTimeout(1_500)
    await expect(page.locator('#typst-svg-output')).toContainText('Embedded report')

    const copy = page.locator('[data-embed-copy]')
    await copy.click()
    await expect(copy).toHaveAttribute('data-state', 'copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Notes file')

    const download = page.waitForEvent('download')
    await page.locator('[data-embed-download]').click()
    expect((await download).suggestedFilename()).toBe('main.pdf')

    // A fresh narrow frame opens on the preview.
    await page.setViewportSize({ width: 390, height: 700 })
    await page.reload()
    await expect(page.locator('[data-embed-pane="preview"]')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.embed-source')).toBeHidden()
  })
})
