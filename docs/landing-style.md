# Landing Page Style Guide

Design language for the Typster marketing landing page (`/`). All tokens
live in `assets/css/app.css`; component markup is split between
`lib/typster_web/components/layouts/marketing.html.heex` (shell + nav)
and `lib/typster_web/controllers/page_html/home.html.heex` (sections).

## Theming

Marketing, authentication, the workspace, and the error page share the theme
bootstrap in `assets/js/theme.js`. Before the stylesheet loads, it sets
`data-theme` to the effective palette and `data-theme-preference` to the
selected mode. System follows OS changes. Explicit choices persist in
`localStorage["phx:theme"]`.
The theme toggle uses the View Transitions API for a circular reveal centered
on the button.

```html
<html data-theme="dark" data-theme-preference="system">
```

Both `:root` and `[data-theme="dark"]` define all `--mk-*` color/shadow
tokens, so any component using those variables gets dark-mode adaptation
automatically without per-component overrides.

## Color tokens

Defined as CSS custom properties on `:root` (light) and overridden under
`[data-theme="dark"]`.

### Brand
| Token            | Light       | Dark        | Usage                       |
| ---------------- | ----------- | ----------- | --------------------------- |
| `--mk-pri`       | `#504ba3`   | `#aaa7ed`   | Primary CTA, brand mark     |
| `--mk-pri-h`     | `#403b88`   | `#c3c0f4`   | Primary hover               |
| `--mk-on-pri`    | `#fff`      | `#171719`   | Text on primary actions     |
| `--mk-pri-50`    | `#eef2ff`   | rgba indigo | Pill background, soft chips |
| `--mk-pri-100`   | `#e0e7ff`   |             | Pill border                 |

The brand mark uses the selected primary color and its contrasting foreground.

### Neutrals
| Token         | Light       | Dark        | Usage                       |
| ------------- | ----------- | ----------- | --------------------------- |
| `--mk-fg`     | `#232323`   | `#fafafa`   | Headings, primary text      |
| `--mk-fg2`    | `#3f3f46`   | `#d4d4d8`   | Body, secondary text        |
| `--mk-fg3`    | `#66666d`   | `#a1a1aa`   | Muted, captions             |
| `--mk-fg4`    | `#6d6c73`   | `#92929a`   | Disabled, hint              |
| `--mk-bd`     | `#e4e4e7`   | `#333337`   | Border default              |
| `--mk-bd2`    | `#f4f4f5`   | `#1f1f23`   | Surface hover, separators   |
| `--mk-bg`     | `#fcfcfa`   | `#171719`   | Card surface                |
| `--mk-bg2`    | `#f6f6f3`   | `#1d1d20`   | Tinted section bg           |
| `--mk-bg3`    | `#f1f1f3`   | `#242428`   | Inset surface (3rd tier)    |

Text fields and project search use `--mk-input-bd` for their resting boundary.

### Accent theming (`[data-accent]`)
The product UI lets a user pick an accent. `_accent.css` overrides
`--mk-pri`/`-h`/`-50`/`-100` on a `[data-accent="…"]` ancestor (`indigo`
default, plus `violet`, `sky`, `emerald`, `rose`), with `[data-theme="dark"]`
descendant variants. The app applies it via `data-accent` on the `.ts-app`
wrapper from `current_scope.user.accent_color`; dark mode wins on specificity
because `data-theme` lives on `<html>` and `data-accent` on a descendant. The
focus ring (`--ring`) derives from `--mk-pri` via `color-mix`, so it retints too.
Collaborator avatars and remote cursor labels use `--mk-presence-ink` on the
fixed presence palette. The owner chip follows the user’s accent.

### Page background

Use `--mk-bg` for the page and `--mk-bg2` for inset panels. The browser canvas uses the page color during overscroll.

### Accent code-token palette (mock editor)
| Class             | Color token      | Role                     |
| ----------------- | ---------------- | ------------------------ |
| `.mk-tok-comment` | `--mk-fg3`       | Slash-slash comment      |
| `.mk-tok-keyword` | `--mk-pri`       | `#set`, `#datetime`      |
| `.mk-tok-string`  | `--mk-success-h` | String literals          |
| `.mk-tok-heading` | `--mk-error-h`   | `=`, `==` headings        |
| `.mk-tok-em`      | `--mk-info-h`    | `*bold*`, `_em_`         |

## Typography

- **Family:** Inter (weights 100–900) with a system sans fallback. Inter,
  Instrument Serif, and JetBrains Mono load from local WOFF2 files under
  `priv/static/fonts/`. Each family includes its license. The font faces in
  `assets/css/_fonts.css` specify character ranges for browser subsetting.
- **Base:** `14px / 1.5`, antialiased.
- **Hero h1:** clamp-style sizing, weight `700`, tight line-height,
  `<em>` set in brand-colored Instrument Serif italic.
- **Section h2 (`.mk-section-h`):** large display weight on neutral fg.
- Section headings introduce each landing section directly.
- **Mono surfaces** use JetBrains Mono with a system monospace fallback.

## Surface treatment

Marketing, auth and workspace pages use solid surfaces. Login and registration center a single unboxed form. Rules separate content groups, and modal dialogs use a neutral scrim. Compiled pages retain their paper treatment.

## Layout

- **Container:** `.mk-container` is centered, `max-width: ~1100px`,
  symmetric horizontal padding.
- **Sections:** `.mk-section` provides vertical rhythm with `~96px`
  padding. `.mk-section-tinted` fills with `--mk-bg2`.
- **Navigation** uses a fixed, lightly bordered bar. Its surface becomes opaque on scroll. At 900px and below, links move into a native popover. The primary account action stays visible on phones.

## Components

### Buttons (`.mk-btn`)
- Heights `34px` (`-sm`), `40px` (default), `48px` (`-lg`).
- `border-radius` `var(--mk-r-sm)` / `var(--mk-r)` for `-lg`.
- Variants: `-primary` (filled brand), `-light` (white on dark CTA
  band), `-outline` (border + neutral surface), `-ghost` (text-only,
  hover bg).
- Active state scales to `0.97`, transitions `120–160ms` with
  `--mk-ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`).
- Disabled (`:disabled` / `[disabled]`): `opacity 0.45`, `cursor:
  not-allowed`; hover and active states are suppressed (gated on
  `:not(:disabled)`).

### Hero and editor mock

The hero has one writing action. Release and free-plan details sit below it.
The mock shows files, Typst source and paper on desktop. At 900px it drops
the file sidebar. At 600px it stacks a source excerpt above the paper.

### Product facts, features and workflow

`.mk-proof-grid` presents four product facts in a compact line. Features pair a title with a description. The shortcut disclosure lists editor commands using the visitor’s platform modifier.

### Snippet switcher (`.mk-demo-section`)
Four buttons select a snippet and expose the selection through `aria-pressed`.
The 420px desktop panel pairs scrollable source with its rendered page. At
900px and below the page sits beneath the source. At 480px and below the buttons form two rows.

### Use cases and roadmap

`.mk-writing-list` and `.mk-roadmap-list` use ruled rows. Roadmap entries share a timing label within each group.

### Pricing (`.mk-price-grid`)

Shared grid rows align plan names, descriptions, prices, actions and feature
lists. Rules separate columns and a tint marks the featured plan. Plans
stack at 900px.

### FAQ (`.mk-faq`)
The whole question row toggles its native `<details>` disclosure. Its plus icon
rotates when the answer opens. The whole row shows keyboard focus.

### Badge / Status chip (`.mk-badge`)

Small inline status label with a softly rounded fill.

```html
<span class="mk-badge mk-badge-success">
  <span class="mk-badge-dot"></span> Published
</span>
```

- **Base:** `.mk-badge` — rounded fill, `11px`, 500 weight.
- **Sizes:** `.mk-badge-sm` (10px), `.mk-badge-lg` (12px).
- **`.mk-badge-dot`** — 5px dot in `currentColor` for live-indicator patterns.
- **Variants:** `-default`, `-primary`, `-accent`, `-success`, `-warning`, `-error`, `-info`.
  Soft status badges use the tinted background and border. Solid status badges
  use the status foreground as their fill and `--mk-on-pri` for their text.

### Inline alert (`.mk-alert`)

Full-width informational block. Reaches for `.mk-r` radius and semantic colors.

```html
<div class="mk-alert mk-alert-warning">
  <span class="mk-alert-icon"><!-- SVG --></span>
  <div class="mk-alert-body">
    <span class="mk-alert-title">Draft saved</span>
    Your changes were queued — compile to publish.
  </div>
</div>
```

- **Base:** `.mk-alert` — flex, 14px body, 16px icon slot.
- **`.mk-alert-title`** — 600 weight, 13px, renders in `currentColor`.
- **Variants:** `-default`, `-info`, `-success`, `-warning`, `-error`.

### Floating notifications (`.mk-toast`)

Stacked, auto-dismissing toasts anchored bottom-right. Created via JS — no markup needed.

**JS API:**
```js
// basic
mkToast('Document compiled.', { type: 'success' })

// with title + custom duration
mkToast('Sync failed — check your connection.', {
  type: 'error',
  title: 'Export error',
  duration: 6000,      // ms; 0 = persistent
})

// returns dismiss fn
const close = mkToast('Processing…', { type: 'info', duration: 0 })
close() // call to dismiss
```

- **`type`:** `'default'` | `'success'` | `'warning'` | `'error'` | `'info'`
- Toasts use the theme’s surface, a status-colored indicator and a single shadow.
- **`mk-toast-progress`** — 2px bottom bar that depletes over `duration`; hidden when `prefers-reduced-motion`.
- **Stack:** `.mk-toast-stack` is appended to `<body>` on first call; `aria-live="polite"` for screen readers.
- Respects `prefers-reduced-motion` — animations disabled.

### Dialog / Modal (`.mk-dialog`)

Centered overlay for confirmations, forms, detail views.

```html
<div class="mk-dialog-backdrop" id="my-dialog" style="display:none" data-dismiss-on-backdrop>
  <div class="mk-dialog">
    <div class="mk-dialog-head">
      <h2 class="mk-dialog-title">Delete <em>document</em></h2>
      <button class="mk-dialog-close" onclick="mkDialogClose(this.closest('.mk-dialog-backdrop'))">
        <!-- X SVG -->
      </button>
    </div>
    <p class="mk-dialog-sub">This can't be undone.</p>
    <div class="mk-dialog-body">…</div>
    <div class="mk-dialog-footer">
      <button class="mk-btn mk-btn-outline" onclick="mkDialogClose(document.getElementById('my-dialog'))">Cancel</button>
      <button class="mk-btn mk-btn-primary">Delete</button>
    </div>
  </div>
</div>
```

**JS helpers:**
```js
mkDialogOpen(document.getElementById('my-dialog'))
mkDialogClose(document.getElementById('my-dialog'))
```

- **Base backdrop:** `.mk-dialog-backdrop` — fixed neutral scrim, flex-centered.
- **Sizes:** `.mk-dialog-sm` (360px), default (480px), `.mk-dialog-lg` (640px), `.mk-dialog-xl` (800px).
- **`data-dismiss-on-backdrop`** — clicking the backdrop closes the dialog.
- **Title `<em>`** renders in Instrument Serif italic + `--mk-pri`, matching the hero/auth pattern.
- **`.mk-dialog-footer`** — right-aligned actions; `.mk-dialog-footer-left` for left-aligned.
- **`.mk-dialog-danger`** — danger variant: error-colored title.
- Mobile dialogs align to the lower edge and use the full width.

### Footer (`.mk-foot`)

The footer groups the brand, resource links and copyright. Registration is available in the header, hero and pricing.

## Product UI (`.ts-*`)

The authenticated app (editor, projects, settings) uses a `.ts-*` class system
in `_typster_ui.css`, aliasing the `--mk-*` tokens (so dark mode + accent come
for free). It reuses the landing's floating `.mk-nav` and the Instrument Serif
italic accent. Key shared primitives added with the product-UI redesign:

| Class             | Role                                                      |
| ----------------- | --------------------------------------------------------- |
| `.ts-serif`       | Instrument Serif italic accent (mirrors landing `<em>`)   |
| `.ts-seg`         | Segmented control (theme/filter switches)                 |
| `.ts-pill`        | Status pill (`--accent`/`--success`/`--error` variants)   |
| `.ts-window`      | Shared container for files, source and preview                 |
| `.ts-formatbar`   | Formatting row for the open file: `__scroll` holds bold, italic, inline code, inline math, heading (cycles `=`→`==`→`===`→plain), bullet and numbered list, link and comment (lists and comments toggle on every selected line); `__end` pins Insert, soft wrap and Find so they stay reachable on phones. Shortcuts: ⌘/Ctrl B, I, E, /, Shift+8, Shift+7; Alt+Z wraps. It gets its own row below the tabs when the source pane is under 44rem |
| `.ts-pop`         | Anchored popover menu (`popover` + `data-anchor-pop`, placed by `popover_anchor.js` through `--pop-left`/`--pop-top`; `data-align="end"` right-aligns). Items are `.ts-pop__item`; arrow keys move between them, `aria-current` marks the chosen one. Used by the format bar's Insert menu and the embed file picker |
| `.ts-formatbar__toggle` | Soft-wrap toggle (`aria-pressed`, accent tint when on). Wrap is on by default and stored in `localStorage["typster:wrap"]`; read-only views always wrap |
| `.ts-pvnav`       | Preview page jumps ("2 / 5", prev/next, PageUp/PageDown/Home/End on the focused preview) and zoom (`preview_nav.js`). 100% is the printed size; the default fits the pane up to 100%; the fit button fills the pane width. Zoom sets the paper's width, not a transform. Page controls show only for multi-page documents. Editor zoom is stored in `localStorage["typster:preview_zoom"]` |
| `.ts-outline`     | Appears below the file tree when the file has headings. The heading under the cursor gets `.is-active` |
| `.ts-tb__omni` | Opens the command palette for files, headings and editor actions. Ctrl/⌘P and Ctrl/⌘K also open it. |
| `.ts-tree__item` | File tree row: a 1px bordered box, transparent at rest, grey on hover, accent fill and accent border for the open file. Rows inside a folder draw one 1px guide per level under the ancestors' chevrons (`--depth`, set by `FileTree`); folders carry a folder / folder-open icon |
| `.ts-tree__badge` | Red error count on a file row (from compile diagnostics)  |
| `.ts-tree__dir--assets` | Virtual `assets/` folder row: a toggle button plus the upload label |
| `.ts-side__foot`  | Pinned "Upload file" row under the outline: opens the picker for every file type the project takes and auto-uploads; hidden under 600px of height |
| `.ts-side__dropzone` | Overlay covering the sidebar while a desktop file hovers anywhere over the editor (the shell is the drop target, `.ts-editor.phx-drop-target-active`): accent tint and a "Drop to add" label; the rest goes under `--mk-scrim` via `.ts-editor::after`; pointer-events none |
| `_editor_compact.css` | Viewport fit: `.ts-app` is clipped so the editor never scrolls as a page (only the sidebar lists, CodeMirror, preview and drawer body scroll); the chrome tightens under 760px and again under 600px of height |
| `.ts-statusbar`   | Editor language, cursor position, document counts and compile log. One line on phones: the language and compile time drop out under 560px |
| `.ts-savestat`    | Save state in the top bar: a dot plus a "Saved"/"Saving…" label; the label becomes screen-reader-only under 1100px |
| `.ts-list__row` | Project name links to the editor; the link's `::after` covers the row, so the tile and the empty space open the project too (actions and the shared badge sit above it). Rows tint on hover. Edit time, file count and shared status identify the project. |
| `.ts-project-icon` | 40px tile leading each project row: a leading emoji as itself, upright in the system emoji font (`--emoji`); otherwise the name's first letter (else its first digit, else `·`), capitalised, in Instrument Serif italic, with Cormorant 600 italic for Cyrillic. © and ® count as text. Flat fill from a 16-color palette in `ProjectLive.Index` (`--ts-h`, `--ts-c`), hashed from the project id so a rename keeps the color. Eight pale tiles carry a dark letter, eight `--deep` tiles a white one, so neighbouring hues still differ in lightness; yellows and limes are pale only so dark mode never turns them olive. Each theme sets the tile and letter lightness |
| `.ts-swatch`      | Settings accent swatch (`--sw` hue)                       |
| `.ts-emptystate`  | Blank-page prompt with actions to start a file or open a template                            |
| `.ts-settings-section` | Always-visible appearance controls with labelled theme options and color swatches |
| `.ts-tpl-panel`   | Template disclosure on the projects page, with saved files and an upload target; the new-project dialog offers them under "Start from". The editor sidebar no longer lists templates |
| `.ts-dragghost`   | Drag image for a sidebar row: chip, name, snippet to insert |
| `.ts-preview__flash` | Accent band (`--mk-pri-100` fill, `--mk-pri` outline) flashed over the rendered run holding the editor caret; placed by JS via `--flash-*` custom properties, fades out on its own (see `docs/preview-sync.md`) |
| `.ts-prefrow`     | Settings preference row (label + control)                 |
| `.ts-cm-search`   | Custom CodeMirror find & replace panel (`_codemirror.css`) |

### Compact screens and dialogs

- Project search and sorting appear once a project exists and remain available when a search returns zero results. The template library opens from its summary. The creation dialog keeps keyboard focus inside and returns it to its opener. File and project actions are reachable by keyboard and touch.
- The compact editor switches between Files, Source, and Preview. The file tree, CodeMirror, and the rendered paper stay mounted when switching panes. The account popover exposes appearance and navigation, and Escape returns focus to the avatar.
- The command palette highlights the active result and shows a localized message when a query has no matches.
- At 640px and below, sharing uses the viewport width with a small gutter. The header and four tab buttons stay visible while the body scrolls. Paid link options sit in a disclosure. The Embed tab offers a copyable iframe. The invitation and PDF export actions wrap onto their own rows.
- Public links offer a Source/Preview switch on phones.
- The embed (`/embed/:token`, no LiveView socket) wires its bar from `embed_tools.js`: a Source/Split/Preview switch (`.emb-seg`, `data-pane` on `.embed-comp`; `auto` is split on wide frames and preview-only at 640px and below), a file picker for multi-file projects (`.emb-file` + `.ts-pop`, hidden by `tree=0`; it changes the source pane only, the preview stays on the entry document), copy source (`.emb-act`, `data-state="copied"`) and Download PDF when the link allows downloads. Page jumps and zoom float over the preview (`.emb-pvtools`, also on `/p`).
- Email and password settings open independently below appearance. The email summary displays the current address.
- Login starts with an email link. Switching to password keeps the address and shows the session preference. Registration offers email signup.

### Find & replace panel (`.ts-cm-search`)
Custom CodeMirror search panel supplied by `cm_search_panel.js` via
`search({ createPanel })`, replacing CM's stock panel. A find row (input +
live match count "3 of 12"/"No results"/"Invalid regex", `Aa`/`.*`/whole-word
icon toggles with an `.is-active` accent state, ↑/↓ nav, a labelled "Select
all", close) over a separated replace row ("Replace" / "Replace all"). Every
control has a `title` + `aria-label`. Styled entirely from tokens in
`_codemirror.css` (no JS colors), so light/dark/accent are free. Opened via the
format-bar Find button (`<i data-lucide="search">`, `cmd: "search"` →
`editorInstance.openSearch()`) or ⌘F. Behaviour comes from the official
`@codemirror/search` commands; action buttons flush the debounced query first.

Formatting-toolbar glyphs use `lucide` (`data-lucide`, re-init via
`window.mkIcons` on LiveView patches); brand marks use `simple-icons`;
everything else uses heroicons `<.icon name="hero-…">`.

### Typst syntax highlighting (`typst_highlight.js`)

The CodeMirror editor highlights Typst with **Shiki's official Typst TextMate
grammar** (VS Code quality), painted as CodeMirror decorations — there is no
mature Lezer Typst grammar yet (`codemirror-lang-typst` is on the README
roadmap). It uses Shiki's **JavaScript regex engine** (`forgiving: true`, no
extra oniguruma WASM) and the `github-light` / `github-dark` themes, swapping on
theme change. Markup (`*bold*` / `_emph_`), `#` code, and `$ $` math are all
distinguished.

**Editor-CodeMirror caveat:** all CodeMirror imports must resolve to a *single*
`@codemirror/view` / `@codemirror/state` instance (editor.js builds `basicSetup`
from granular `@codemirror/*` packages, not the `codemirror` meta-package, and
the lockfile pins one `@codemirror/view`). A second copy makes the decoration
facet identity mismatch and CM silently drops Typst highlighting *and* keymaps.

### Preview "paper" (`#typst-svg-output`)

Compiled Typst renders to a transparent SVG with black glyphs. It is placed on a
white "paper" card (shadow, centered, scales to width) so the document stays
readable in **both** themes — the UI theme never tints the page, matching
Overleaf / typst.app.

Clicking the paper moves the editor caret to the matching source line (across
`#include`d files), and a resting caret scrolls the paper to its text and
flashes `.ts-preview__flash` over it. The mapping aligns the SVG's text layer
with the sources; how it works and where it is approximate is in
`docs/preview-sync.md`.

## Motion

- Landing sections are visible immediately. FAQ and shortcut disclosures animate their open indicators.
- The theme toggle applies and stores the next preference on each press.

- **Easing curves:**
  - `--mk-ease`: `cubic-bezier(.4, 0, .2, 1)` (standard)
  - `--mk-ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)` (overshoot-out)
  - `--mk-ease-in-out`: `cubic-bezier(0.77, 0, 0.175, 1)` (deep)
- All motion respects `@media (prefers-reduced-motion: reduce)`.

## Iconography

Three sources, by context — search them before inventing a mark:

- **App UI (heroicons):** `<.icon name="hero-…" class="size-…"/>` from
  `core_components.ex`. Rendered as a masked `<span>` — no JS init needed. Use
  this for almost everything in the `.ts-*` app.
- **`lucide` (glyphs heroicons lacks):** `<i data-lucide="bold">` upgraded to
  `<svg>` by `window.mkIcons()` (app.js `createIcons` over a curated
  `mkIconSet`). `mkIcons()` runs on `phx:page-loading-stop` and is re-invoked
  from hooks on LiveView patches — any icon added by name to a template must
  also be added to `mkIconSet`. Used by the editor formatting toolbar
  (bold/italic/heading/list/sigma/link/table/image).
- **`simple-icons` (brand marks):** e.g. `siGithub`, `siGoogle`, registered in
  app.js `mkIconSet` and rendered via `data-lucide="github"`. Used for OAuth
  buttons.

**No inline SVG, ever:** never write or generate raw `<svg>` markup inside HEEx,
HTML, JS, or CSS. SVGs must be stored **outside** as standalone `.svg` asset
files and referenced by path (`<img src>`, CSS `background`/`mask`, or a
component that loads the file). When no package icon fits, add a new external
`.svg` and reference it — do not paste the markup into a template. (There is no
`<.mk_icon>` helper or `priv/static/images/icons/`.)

## Semantic color tokens

Added to `:root` (light) and `[data-theme="dark"]` alongside the brand tokens.

| Token family       | Light (hex)  | Dark (rgba/hex)               | Usage                    |
| ------------------ | ------------ | ----------------------------- | ------------------------ |
| `--mk-success`     | `#16a34a`    | `#4ade80`                     | Confirmations, saves     |
| `--mk-success-50`  | `#f0fdf4`    | `rgba(74,222,128,.12)`        | Badge/alert background   |
| `--mk-success-bd`  | `#bbf7d0`    | `rgba(74,222,128,.28)`        | Badge/alert border       |
| `--mk-warning`     | `#d97706`    | `#fbbf24`                     | Caution, beta flags      |
| `--mk-warning-50`  | `#fffbeb`    | `rgba(251,191,36,.12)`        | Badge/alert background   |
| `--mk-warning-bd`  | `#fde68a`    | `rgba(251,191,36,.28)`        | Badge/alert border       |
| `--mk-error`       | `#dc2626`    | `#f87171`                     | Errors, destructive      |
| `--mk-error-50`    | `#fef2f2`    | `rgba(248,113,113,.12)`       | Badge/alert background   |
| `--mk-error-bd`    | `#fecaca`    | `rgba(248,113,113,.28)`       | Badge/alert border       |
| `--mk-info`        | `#0369a1`    | `#38bdf8`                     | Informational            |
| `--mk-info-50`     | `#f0f9ff`    | `rgba(56,189,248,.12)`        | Badge/alert background   |
| `--mk-info-bd`     | `#bae6fd`    | `rgba(56,189,248,.28)`        | Badge/alert border       |

## Spacing scale

Defined as `--mk-sp-*` on `:root` for consistent spacing across components.

| Token        | Value  |
| ------------ | ------ |
| `--mk-sp-1`  | `4px`  |
| `--mk-sp-2`  | `8px`  |
| `--mk-sp-3`  | `12px` |
| `--mk-sp-4`  | `16px` |
| `--mk-sp-5`  | `20px` |
| `--mk-sp-6`  | `24px` |
| `--mk-sp-8`  | `32px` |
| `--mk-sp-10` | `40px` |
| `--mk-sp-12` | `48px` |
| `--mk-sp-16` | `64px` |
| `--mk-sp-24` | `96px` |

## Shadows

| Token             | Use                                     |
| ----------------- | --------------------------------------- |
| `--mk-sh-sm`      | Subtle (kbd chips, small chips)         |
| `--mk-sh-md`      | Cards, mid-elevation surfaces           |
| `--mk-sh-lg`      | Raised surfaces          |
| `--mk-sh-2xl`     | Highest overlay elevation         |

## Radii

| Token         | Value      | Use                          |
| ------------- | ---------- | ---------------------------- |
| `--mk-r-sm`   | `0.375rem` | Buttons, small chips         |
| `--mk-r`      | `0.5rem`   | Cards, large buttons, mocks  |
| (literal 18px)|            | Floating navbar              |

## Accessibility

- `color-scheme: light/dark` declared on `<html>` so native form
  controls and scrollbars match the active theme.
- Use a visible `:focus-visible` ring on links, buttons, and keyboard controls.
  Dialogs contain tab focus and return it to the opener when dismissed.
- Reduced motion suppresses overlay and notification fades.

## Static preview

`preview-export/index.html` is an offline English snapshot with its own stylesheet and fonts. Theme, navigation, FAQ and example controls work from disk. Account and locale links open the local app on port 4000.
