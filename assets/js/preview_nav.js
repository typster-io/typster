// Preview navigation shared by the editor and the share/embed views: zoom
// (fit to the pane, or a real-size percentage), a "page n / m" counter, and
// previous/next page jumps, plus PageUp/PageDown/Home/End paging while the
// preview has focus.
//
// The compiled document is one <svg> holding a `g.typst-page` per page. Zoom
// sets the width of its wrapper (#typst-svg-output) instead of a CSS
// transform, so the scroll area grows and shrinks with the pages.
//
// Controls are found inside `root` by data attribute:
//   [data-zoom="out|in|fit"], [data-zoom-label], [data-page="prev|next"],
//   [data-page-label] (its data-template holds "%{page} / %{count}").

const STEPS = [25, 33, 50, 67, 75, 90, 100, 110, 125, 150, 175, 200, 250, 300]
// CSS px per typographic point: 100% shows a page at its printed size.
const PX_PER_PT = 96 / 72
// Below this the pane is too narrow for a padded page; "auto" fills it.
const GUTTER = 48

function output(scroller) {
  return scroller.querySelector("#typst-svg-output")
}

function pages(scroller) {
  const out = output(scroller)
  return out ? Array.from(out.querySelectorAll("g.typst-page")) : []
}

// The page width in pt, read from the svg's viewBox (pages share a width in
// practice; the widest page wins when they differ).
function pageWidthPt(scroller) {
  const svg = output(scroller)?.querySelector("svg")
  const box = svg?.viewBox?.baseVal
  return box && box.width > 0 ? box.width : 595
}

export function mountPreviewNav(root, scroller, opts = {}) {
  if (!root || !scroller) return { destroy() {} }
  const storeKey = opts.storeKey || null
  // "auto": fit the pane, but never larger than real size. "fit": always fill
  // the pane width. A number: that percentage of real size.
  let mode = "auto"
  if (storeKey) {
    try {
      const saved = localStorage.getItem(storeKey)
      if (saved === "fit") mode = "fit"
      else if (saved && Number.isFinite(+saved)) mode = +saved
    } catch (_e) {
      // Private mode: start from auto.
    }
  }

  const q = (sel) => root.querySelector(sel)
  const zoomLabel = q("[data-zoom-label]")
  const fitButton = q('[data-zoom="fit"]')
  const pageLabel = q("[data-page-label]")
  const prevButton = q('[data-page="prev"]')
  const nextButton = q('[data-page="next"]')
  const template = pageLabel?.dataset.template || "%{page} / %{count}"

  const realWidth = () => pageWidthPt(scroller) * PX_PER_PT
  const fitWidth = () => {
    const style = getComputedStyle(scroller)
    const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
    return Math.max(scroller.clientWidth - pad, 120)
  }
  const widthFor = (m) => {
    if (m === "fit") return fitWidth()
    if (m === "auto") return Math.min(fitWidth(), realWidth())
    return (realWidth() * m) / 100
  }
  const percent = () => Math.round((widthFor(mode) / realWidth()) * 100)

  const applyZoom = () => {
    const out = output(scroller)
    if (out) {
      // `auto` keeps the stylesheet's responsive width so it tracks the pane.
      out.style.width = mode === "auto" ? "" : `${Math.round(widthFor(mode))}px`
      out.style.maxWidth = mode === "auto" ? `${Math.round(realWidth())}px` : "none"
    }
    if (zoomLabel) zoomLabel.textContent = `${percent()}%`
    if (fitButton) fitButton.setAttribute("aria-pressed", String(mode === "fit"))
  }

  const store = () => {
    if (!storeKey) return
    try {
      localStorage.setItem(storeKey, String(mode))
    } catch (_e) {
      // ignore
    }
  }

  const step = (dir) => {
    const now = percent()
    const next =
      dir > 0
        ? STEPS.find((s) => s > now) ?? STEPS[STEPS.length - 1]
        : [...STEPS].reverse().find((s) => s < now) ?? STEPS[0]
    mode = next
    applyZoom()
    store()
  }

  // Index of the page whose top has passed 40% of the viewport.
  const currentPage = () => {
    const list = pages(scroller)
    if (!list.length) return { index: 0, count: 0, list }
    const top = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.4
    let index = 0
    list.forEach((g, i) => {
      if (g.getBoundingClientRect().top <= top) index = i
    })
    return { index, count: list.length, list }
  }

  const updatePages = () => {
    const { index, count } = currentPage()
    if (pageLabel) {
      pageLabel.textContent = count
        ? template.replace("%{page}", index + 1).replace("%{count}", count)
        : template.replace("%{page}", "–").replace("%{count}", "–")
    }
    if (prevButton) prevButton.disabled = count === 0 || index === 0
    if (nextButton) nextButton.disabled = count === 0 || index >= count - 1
    // Children, not `root`: LiveView keeps patching the attributes of a
    // phx-update="ignore" container itself.
    root.querySelectorAll("[data-multipage-only]").forEach((el) => (el.hidden = count < 2))
  }

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const goTo = (i) => {
    const { list } = currentPage()
    const g = list[Math.min(Math.max(i, 0), list.length - 1)]
    if (!g) return
    const top = g.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
    scroller.scrollTo({ top: Math.max(top - 12, 0), behavior: reduced() ? "auto" : "smooth" })
  }
  const jump = (delta) => goTo(currentPage().index + delta)

  const onClick = (event) => {
    const zoom = event.target.closest("[data-zoom]")
    const page = event.target.closest("[data-page]")
    if (zoom && root.contains(zoom)) {
      const dir = zoom.dataset.zoom
      if (dir === "in") step(1)
      else if (dir === "out") step(-1)
      else if (dir === "fit") {
        mode = mode === "fit" ? "auto" : "fit"
        applyZoom()
        store()
      } else {
        mode = 100
        applyZoom()
        store()
      }
    } else if (page && root.contains(page)) {
      jump(page.dataset.page === "next" ? 1 : -1)
    }
  }

  const onKey = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const { count } = currentPage()
    if (!count) return
    if (event.key === "PageDown") jump(1)
    else if (event.key === "PageUp") jump(-1)
    else if (event.key === "Home") goTo(0)
    else if (event.key === "End") goTo(count - 1)
    else return
    event.preventDefault()
  }

  let frame = null
  const onScroll = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = null
      updatePages()
    })
  }
  const onRendered = () => {
    applyZoom()
    updatePages()
  }
  const resize = new ResizeObserver(() => {
    applyZoom()
    updatePages()
  })

  root.addEventListener("click", onClick)
  scroller.addEventListener("keydown", onKey)
  scroller.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("typster:preview-rendered", onRendered)
  resize.observe(scroller)
  onRendered()

  return {
    destroy() {
      root.removeEventListener("click", onClick)
      scroller.removeEventListener("keydown", onKey)
      scroller.removeEventListener("scroll", onScroll)
      window.removeEventListener("typster:preview-rendered", onRendered)
      resize.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }
}
