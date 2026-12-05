// Client-side controls of the public embed (/embed/:token). The embed renders
// statically inside third-party iframes (no LiveView socket), so every control
// in its bar works from the DOM alone:
//
//   [data-embed-pane]      Source | Split | Preview layout
//   [data-embed-file]      show another project file (read-only)
//   [data-embed-copy]      copy the file on screen
//   [data-embed-download]  download the compiled PDF
//   .emb-pvtools           page jumps + zoom (preview_nav.js)

import { mountPreviewNav } from "./preview_nav"
import { downloadTypstPdf } from "./typst_worker"

const NARROW = "(max-width: 640px)"

function copyText(text) {
  // Cross-origin frames need allow="clipboard-write" for the async API; the
  // embed snippet sets it, but a hand-written iframe may not, so fall back to
  // a selection copy (allowed during the click gesture).
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => legacyCopy(text))
  }
  return legacyCopy(text)
}

function legacyCopy(text) {
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.className = "emb-copy-buffer"
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand("copy")
  area.remove()
  return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"))
}

export function mountEmbedTools(root, { editor, entry, project, sources }) {
  const comp = root.querySelector(".embed-comp")
  if (!comp) return

  // ── Layout ────────────────────────────────────────────────────────────────
  const paneButtons = Array.from(root.querySelectorAll("[data-embed-pane]"))
  const narrow = window.matchMedia(NARROW)
  let chosen = null
  const effectivePane = () => chosen || (narrow.matches ? "preview" : "split")
  const syncPanes = () => {
    const pane = effectivePane()
    comp.dataset.pane = chosen || "auto"
    paneButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.embedPane === pane)))
  }
  paneButtons.forEach((button) =>
    button.addEventListener("click", () => {
      chosen = button.dataset.embedPane
      syncPanes()
      // CodeMirror measured itself while hidden; re-measure once visible.
      requestAnimationFrame(() => editor?.editor?.requestMeasure())
    })
  )
  narrow.addEventListener("change", syncPanes)
  syncPanes()

  // ── File picker ───────────────────────────────────────────────────────────
  const fileLabel = root.querySelector("[data-embed-file-label]")
  let shownPath = entry.path
  root.querySelectorAll("[data-embed-file]").forEach((button) =>
    button.addEventListener("click", () => {
      const path = button.dataset.embedFile
      const source = sources.find((s) => s.path === path)
      if (!source || !editor || path === shownPath) return
      editor.showDocument(path === entry.path ? entry.content : source.content, source.language)
      shownPath = path
      if (fileLabel) fileLabel.textContent = path
      root
        .querySelectorAll("[data-embed-file]")
        .forEach((b) => b.setAttribute("aria-current", String(b.dataset.embedFile === path)))
      // Picking a file from the preview-only layout shows its source.
      if (effectivePane() === "preview") {
        chosen = narrow.matches ? "source" : "split"
        syncPanes()
        requestAnimationFrame(() => editor.editor.requestMeasure())
      }
    })
  )

  // ── Copy ──────────────────────────────────────────────────────────────────
  const copyButton = root.querySelector("[data-embed-copy]")
  let copyTimer = null
  copyButton?.addEventListener("click", () => {
    const text = editor ? editor.editor.state.doc.toString() : entry.content
    copyText(text)
      .then(() => {
        copyButton.dataset.state = "copied"
        copyButton.setAttribute("aria-label", copyButton.dataset.labelDone)
      })
      .catch(() => {
        copyButton.dataset.state = "failed"
        copyButton.setAttribute("aria-label", copyButton.dataset.labelFailed)
      })
      .finally(() => {
        clearTimeout(copyTimer)
        copyTimer = setTimeout(() => {
          delete copyButton.dataset.state
          copyButton.setAttribute("aria-label", copyButton.dataset.label)
        }, 1600)
      })
  })

  // ── Download ──────────────────────────────────────────────────────────────
  root.querySelector("[data-embed-download]")?.addEventListener("click", () => {
    if (entry.language === "typst") downloadTypstPdf(entry.content, project, entry.path)
  })

  // ── Preview navigation ────────────────────────────────────────────────────
  const tools = root.querySelector(".emb-pvtools")
  const scroller = document.getElementById("preview-container")
  if (tools && scroller) mountPreviewNav(tools, scroller)
}
