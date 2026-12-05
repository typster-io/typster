import { test, expect } from "@playwright/test"

const stabilityMs = Number(process.env.THEME_STABILITY_MS || 7_000)

const readThemeState = async (page) =>
  page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
    htmlBackground: getComputedStyle(document.documentElement).backgroundColor,
    bodyBackground: getComputedStyle(document.body).backgroundColor
  }))

const installThemeRecorder = async (page, theme) => {
  await page.addInitScript((storedTheme) => {
    window.__themeChanges = []
    window.__recordThemeChange = (source) => {
      window.__themeChanges.push({
        source,
        theme: document.documentElement.getAttribute("data-theme"),
        at: performance.now()
      })
    }

    localStorage.setItem("phx:theme", storedTheme)

    new MutationObserver((mutations) => {
      if (mutations.some((mutation) => mutation.attributeName === "data-theme")) {
        window.__recordThemeChange("mutation")
      }
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    })
  }, theme)
}

const expectStoredThemeToStayStable = async (page, theme) => {
  await installThemeRecorder(page, theme)
  await page.goto("/")

  await expect
    .poll(() => page.evaluate(() => document.documentElement.getAttribute("data-theme")))
    .toBe(theme)

  const initial = await readThemeState(page)

  await page.waitForTimeout(stabilityMs)

  const final = await readThemeState(page)
  const changes = await page.evaluate(() => window.__themeChanges)

  expect(final).toEqual(initial)
  expect(changes.every((change) => change.theme === theme)).toBe(true)
}

test.describe("theme stability", () => {
  test("saved dark theme does not switch by itself", async ({ page }) => {
    await expectStoredThemeToStayStable(page, "dark")
  })

  test("saved light theme does not switch by itself", async ({ page }) => {
    await expectStoredThemeToStayStable(page, "light")
  })
})

test("landing surfaces follow the system until a visitor picks a theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
  await page.goto("/")
  const nav = page.locator(".mk-nav")
  const navFill = () => nav.evaluate(el => getComputedStyle(el).backgroundColor)
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  const systemDarkFill = await navFill()
  expect(await page.evaluate(() => localStorage.getItem("phx:theme"))).toBeNull()

  await page.emulateMedia({ colorScheme: "light" })
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light")
  await expect.poll(navFill).not.toBe(systemDarkFill)

  await page.locator(".mk-theme-toggle").click()
  await expect.poll(navFill).toBe(systemDarkFill)
  await page.emulateMedia({ colorScheme: "dark" })
  await page.emulateMedia({ colorScheme: "light" })
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
})

test("switching theme updates a second open tab", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" })
  await page.goto("/")
  const other = await context.newPage()
  await other.emulateMedia({ colorScheme: "light" })
  await other.goto("/users/log-in")
  await page.locator(".mk-theme-toggle").click()
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark")
  await expect(other.locator("html")).toHaveAttribute("data-theme-preference", "dark")
})

test("the landing page loads its three brand typefaces from the app", async ({ page }) => {
  await page.goto("/")
  const faces = await page.evaluate(async () => {
    await document.fonts.ready
    return [...new Set([...document.fonts].filter(face => face.status === "loaded").map(face => face.family))]
  })
  expect(faces).toEqual(expect.arrayContaining(["Inter", "Instrument Serif", "JetBrains Mono"]))
})
