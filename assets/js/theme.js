// Resolve the preference before the stylesheet paints. Keep the selected
// preference separate from the palette currently supplied by the OS.
(() => {
  const key = "phx:theme"
  const root = document.documentElement
  const system = window.matchMedia("(prefers-color-scheme: dark)")

  function syncControls() {
    for (const control of document.querySelectorAll("button[data-phx-theme]")) {
      control.setAttribute("aria-pressed", String(control.dataset.phxTheme === root.dataset.themePreference))
    }
  }

  function apply(preference) {
    const explicit = preference === "light" || preference === "dark"
    root.dataset.themePreference = explicit ? preference : "system"
    const forced = document.getElementById("typster-embed")?.dataset.theme
    const effective = explicit ? preference : (system.matches ? "dark" : "light")
    root.dataset.theme = forced === "light" || forced === "dark" ? forced : effective
    syncControls()
  }

  function readPreference() {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }

  window.setMkTheme = preference => {
    apply(preference)
    try {
      if (root.dataset.themePreference === "system") localStorage.removeItem(key)
      else localStorage.setItem(key, preference)
    } catch { /* The preference still applies in this document. */ }
  }

  apply(readPreference())
  document.addEventListener("DOMContentLoaded", syncControls)
  window.addEventListener("phx:page-loading-stop", syncControls)
  system.addEventListener("change", () => {
    if (root.dataset.themePreference === "system") apply("system")
  })
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) apply(readPreference())
  })
  window.addEventListener("phx:set-theme", event => {
    const control = event.target.closest?.("[data-phx-theme]")
    if (control) window.setMkTheme(control.dataset.phxTheme)
  })
})()
