// Anchors `[popover][data-anchor-pop]` menus under the button that opens them
// (`popovertarget`). Native anchor positioning is not in every browser yet, so
// the open popover gets its coordinates as custom properties; CSS
// (`.ts-pop`) places it. `data-align="end"` right-aligns it to the button.
// It flips above the button when there is no room below.

const GAP = 6
const EDGE = 8

function place(pop) {
  const invoker = document.querySelector(`[popovertarget="${pop.id}"]`)
  if (!invoker) return
  const anchor = invoker.getBoundingClientRect()
  const box = pop.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight

  let left = pop.dataset.align === "end" ? anchor.right - box.width : anchor.left
  left = Math.min(Math.max(left, EDGE), vw - box.width - EDGE)

  let top = anchor.bottom + GAP
  if (top + box.height > vh - EDGE && anchor.top - GAP - box.height > EDGE) {
    top = anchor.top - GAP - box.height
  }

  pop.style.setProperty("--pop-left", `${Math.round(left)}px`)
  pop.style.setProperty("--pop-top", `${Math.round(top)}px`)
}

export function installPopoverAnchors() {
  // `toggle` does not bubble, so listen in the capture phase.
  document.addEventListener(
    "toggle",
    (event) => {
      const pop = event.target
      if (!(pop instanceof HTMLElement) || !pop.matches("[popover][data-anchor-pop]")) return
      if (event.newState === "open") {
        place(pop)
        pop.querySelector("button:not([disabled]), [href]")?.focus({ preventScroll: true })
      }
    },
    true
  )
  // Arrow keys walk the menu's items; the popover's own light dismiss
  // handles Escape and outside clicks.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const pop = event.target.closest?.("[popover][data-anchor-pop]")
    if (!pop) return
    const items = Array.from(pop.querySelectorAll("button:not([disabled]), [href]"))
    const at = items.indexOf(document.activeElement)
    const next = items[(at + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]
    next?.focus()
    event.preventDefault()
  })
  window.addEventListener("resize", () => {
    document.querySelectorAll("[popover][data-anchor-pop]:popover-open").forEach(place)
  })
}
