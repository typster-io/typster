import { expect, test } from "@playwright/test"

test.describe("system dark theme before JavaScript runs", () => {
  test.use({ javaScriptEnabled: false, colorScheme: "dark" })

  test("syntax and compile status use the same colors as explicit dark mode", async ({ page }) => {
    await page.goto("/")
    const labels = page.locator(".mk-mock :is(.mk-tok-heading, .mk-tok-string, .mk-tok-em, .mk-badge-success)")
    const colors = () => labels.evaluateAll(items => items.map(item => {
      const style = getComputedStyle(item)
      return [style.color, style.backgroundColor]
    }))
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark")
    const systemColors = await colors()
    expect(systemColors.length).toBeGreaterThan(0)
    await page.evaluate(() => { document.documentElement.dataset.theme = "dark" })
    expect(await colors()).toEqual(systemColors)
  })
})

for (const locale of ["en", "ru"]) {
  test(`all four examples fit and show their output on a small phone in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(`/locale/${locale}`)

    const status = page.locator(".mk-mock-status")
    await status.scrollIntoViewIfNeeded()
    await expect(status).toBeInViewport({ ratio: 1 })
    const buttons = page.locator(".mk-demo-tabs").getByRole("button")
    await expect(buttons).toHaveCount(4)
    for (const button of await buttons.all()) {
      await button.scrollIntoViewIfNeeded()
      await expect(button).toBeInViewport({ ratio: 1 })
      await button.focus()
      await page.keyboard.press("Enter")
      await expect(button).toHaveAttribute("aria-pressed", "true")
      const panel = page.locator(".mk-demo-panel:visible")
      await expect(panel).toHaveId(await button.getAttribute("aria-controls"))
      await expect(panel.locator(".mk-demo-src")).toBeVisible()
      await expect(panel.locator(".mk-mock-pdf-page")).toBeVisible()
    }
  })
}

test("the FAQ row opens from its padding and closes with the keyboard", async ({ page }) => {
  await page.goto("/#faq")
  const question = page.locator("#faq summary").first()
  const answer = page.locator("#faq details p").first()
  await question.click({ position: { x: 6, y: 6 } })
  await expect(answer).toBeVisible()
  const marker = question.locator(".mk-faq-icon")
  await expect.poll(() => marker.evaluate(el => getComputedStyle(el).transform)).not.toBe("none")
  await page.keyboard.press("Space")
  await expect(answer).toBeHidden()
  await expect(marker).toHaveCSS("transform", "none")
})

for (const locale of ["en", "ru"]) {
  test(`keyboard reference stays available without dominating the landing page in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(`/locale/${locale}`)

    const guide = page.locator(".mk-command-guide")
    const summary = guide.locator("summary")
    await summary.scrollIntoViewIfNeeded()
    await expect(guide).not.toHaveAttribute("open", "")
    await summary.click()
    await expect(guide).toHaveAttribute("open", "")

    const commands = guide.locator(".mk-command-list > div")
    await expect(commands).toHaveCount(3)
    await expect(commands.first().locator("kbd")).toBeVisible()
    await expect(commands.last().locator("kbd")).toBeVisible()
  })
}

test("the landing keeps unique reference destinations after distillation", async ({ page }) => {
  await page.goto("/")

  await expect(page.locator("footer").getByRole("heading", { name: "Resources", level: 2 })).toBeVisible()
  const links = page.locator(".mk-foot a")
  await expect(links).toHaveCount(3)

  await expect.poll(() => links.evaluateAll(items => items.map(link => link.getAttribute("href")))).toEqual([
    "https://typst.app/docs",
    "/projects#templates-panel",
    "https://github.com/typster-io/typster",
  ])

  await expect(page.locator("#how-it-works")).toHaveCount(0)
  await expect(page.locator(".mk-cta-band")).toHaveCount(0)
  await expect(page.locator(".mk-roadmap-status")).toHaveCount(2)
  await expect(page.locator(".mk-roadmap-item")).toHaveCount(5)

  await page.locator('.mk-foot a[href="/projects#templates-panel"]').click()
  await expect(page).toHaveURL(/\/users\/log-in#templates-panel$/)
})

for (const locale of ["en", "ru"]) {
  test(`pricing aligns all three plans and opens registration in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 920, height: 800 })
    await page.goto(`/locale/${locale}`)
    await page.locator(".mk-nav-links a[href='#pricing']").click()
    await expect(page.locator("html")).toHaveAttribute("lang", locale)

    const cards = page.locator("#pricing .mk-price")
    await expect(cards.getByRole("heading", { level: 3 })).toHaveCount(3)
    for (const selector of [".mk-price-amt", ".mk-btn", ".mk-price-list"]) {
      await expect.poll(() => cards.locator(selector).evaluateAll(elements => {
        const tops = elements.map(el => el.getBoundingClientRect().top)
        return Math.max(...tops) - Math.min(...tops)
      })).toBeLessThan(1)
    }

    await page.setViewportSize({ width: 320, height: 700 })
    for (let index = 0; index < await cards.count(); index++) {
      const action = cards.nth(index).getByRole("link")
      await action.scrollIntoViewIfNeeded()
      await expect(action).toBeInViewport({ ratio: 1 })
    }
    const pro = cards.nth(1).getByRole("link")
    await pro.focus()
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/users\/register$/)
    await expect(page.locator("#registration_form").getByRole("textbox").first()).toBeVisible()
    await expect(page.locator("html")).toHaveAttribute("lang", locale)
  })
}

test("the paper koi mark is the brand icon and favicon", async ({ page }) => {
  await page.goto("/")
  const marks = page.locator(".mk-nav .mk-brand-mark, .mk-foot .mk-brand-mark")
  await expect(marks).toHaveCount(2)
  for (const mark of await marks.all()) {
    await expect(mark).toHaveAttribute("src", /\/images\/typster-mark(-[0-9a-f]+)?\.svg/)
    expect(await mark.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  }
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", /typster-mark/)
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", /apple-touch-icon/)
  expect((await page.request.get("/favicon.ico")).ok()).toBe(true)
})
