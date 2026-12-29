# 🎨 Design System

Use this system for learning guides made for Vasavi. Learner projects keep their own styling. The visual direction for **every HTML page under Google STEP** is the illustrated winter roadmap, live since 26 December 2026.

**Start here** · [Roadmap](Google%20STEP/README.html) · [Sprint tracker](Google%20STEP/sprint_tracker.html) · [STL guide](Google%20STEP/stl_essentials.html) · [Teaching guide](Google%20STEP/zz_Backend/teaching_guide.html)

## What is decided

- Keep the sunrise and moonlight landscapes, gold action button, simple geometric headings, handwritten personal touches and illustrated milestones. Give prose one quiet reading column.
- Use this language on the roadmap, sprint tracker, STL guide and mentor guide. Each page keeps its own controls and content. Reserve the full journey illustration for the roadmap.
- **Colors:** Dinesh chose **Sage** for light mode and **Graphite** for dark mode. There is no color picker, only the sun/moon button.
- **Where the look lives:** in `Google STEP/zz_Backend/`. `step-palette.css` holds the colors for all four pages. `step-roadmap.css` and `step-roadmap.js` belong to the roadmap. All four pages load `step-scene.js`, which makes the landscape move using data files built by `scripts/build_step_scene.py`, and `step-motion.css`/`step-motion.js`, which animate the drawings beside headings. Give a drawing’s moving parts an `a-*` class group. Pending days use `--late` with stripes and a number, never colour alone. `step-pages.css` styles the tracker, STL guide and teaching guide. The landscapes are `step-sunrise.webp` and `step-moonlight.webp`, with their prompts in `step-artwork.md`.

## Required shared assets for new HTML pages

The shared files provide selection and theme behavior. Each guide loads its own palette. Every new HTML page must load **`assets/selection.css`**, using a path relative to that page. Updating this one file updates selection colours across all pages that load it.

For a page one folder below the repo root, include this link.

```html
<link rel="stylesheet" href="../assets/selection.css">
```

This selection-only layer applies to **all HTML pages**, including Dice Roll, its practice tasks and Playground, as explicitly requested by Dinesh. It does not style their layouts, typography or exercise answers.

For authored guides, mark the root and load the shared theme control. This example assumes a page one folder below the repo root. Adjust the paths for deeper folders.

```html
<html lang="en" data-guide-ui>
<head>
  <!-- Load the theme script before styles so the saved theme is applied early. -->
  <script src="../assets/guide-theme.js"></script>
  <!-- The page's existing metadata and styles go here. -->
  <link rel="stylesheet" href="../assets/selection.css">
  <link rel="stylesheet" href="../assets/guide-ui.css">
  <link rel="stylesheet" href="palette.css">
</head>
```

The theme script adds a sun/moon SVG button to `header.hero`, or reuses `#themeBtn`. It preserves the existing `wg-theme` preference, follows the system until a preference is chosen, and keeps accessible labels in sync. `guide-ui.css` supplies its styling, focus rings, hero-label contrast, themed scrollbars and reduced-motion support. **Do not include these two guide assets in learner projects or practice tasks.**

---

## Guide palette

Keep a dark evergreen shadow behind the landscape text. Reserve gold for the next action and the current day. The illustration follows light or dark mode.

[step-palette.css](Google%20STEP/zz_Backend/step-palette.css) is the source for these values. Change a color there first, then update this table.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#E7F2E9` | `#1B1B1E` | Sage paper or graphite |
| `--surface` | `#F9FDF8` | `#27272B` | Raised cards and menus |
| `--border` | `#C4DACA` | `#44444A` | Dividers and card edges |
| `--ink` | `#19362E` | `#FAF9F5` | Body and headings |
| `--ink-2` | `#315449` | `#E0DEDE` | Supporting text |
| `--muted` | `#47695E` | `#BDBBC1` | Captions and dates |
| `--accent` | `#11644F` | `#B9C9FF` | Controls, links and completed steps |
| `--on-accent` | `#FFFFFF` | `#182441` | Text over the accent |
| `--lav` | `#D4EBE0` | `#39384A` | Callouts: pale green or slate |
| `--on-lav` | `#133F34` | `#F1EDFF` | Text inside callouts |
| `--ember` | `#FFCB58` | `#FFD26C` | Sunlit gold for the main action and current day |
| `--ember-soft` | `#FFF0CA` | `#45351E` | Hints and reminders |
| `--on-ember` | `#252030` | `#252030` | Text over gold |
| `--coral` | `#F27059` | `#FF937B` | Small pen marks and illustrations |
| `--mint` | `#63C7AE` | `#7FDEC7` | Illustrations and chart fills |
| `--hero-bg` | `#004542` | `#002631` | Evergreen shadow at the edge of the landscape |
| `--hero-fg` | `#FFFEF8` | `#F7FAFF` | Title and secondary action |
| `--hero-fg-2` | `#E1F3F2` | `#DCE8FB` | Intro and small labels |
| `--hero-chip` | `#115754` | `#133747` | Optional hero stats |
| `--hero-line` | `#578884` | `#486777` | Hero dividers |
| `--code-bg` | `#16243C` | `#0B1425` | Code panels |
| `--code-fg` | `#F5F7FF` | `#F5F7FF` | Code text |

Keep `--accent-text` equal to `--accent`. The existing names `--lav` and `--ember` now refer to the soft callout fill and gold. Use `--on-accent`, `--on-lav` and `--on-ember` with their matching fills. Gold, mint and coral need dark ink on top, even at night.

### Implementation

`step-palette.css` uses CSS `light-dark()` with the shared `color-scheme`. Load the guide’s own palette after both shared stylesheets. Match the specificity of the saved theme rule so the toggle and the system preference produce the same colors.

```css
:root[data-guide-ui], :root[data-guide-ui][data-theme] {
  --bg: light-dark(#E7F2E9, #1B1B1E);
  --ink: light-dark(#19362E, #FAF9F5);
  --accent: light-dark(#11644F, #B9C9FF);
  --on-accent: light-dark(#FFFFFF, #182441);
  --selection-bg: var(--accent);
  --selection-fg: var(--on-accent);
}
```

### Code syntax

Use these colors over `--code-bg` in both modes.

| Token | Color | Use |
|---|---|---|
| `--syn-key` | `#C8B5FF` | Keywords |
| `--syn-str` | `#FFD26C` | Strings |
| `--syn-num` | `#7FDEC7` | Numbers |
| `--syn-attr` | `#A8BFFF` | Attributes and function names |
| `--syn-dim` | `#ABBDD7` | Comments |

---

## Typography

| Role | Font | Fallback |
|---|---|---|
| **Display** (headings) | Bricolage Grotesque (500–800) | Segoe UI, system-ui, sans-serif |
| **Body** (paragraphs) | Atkinson Hyperlegible (400, 700) | Segoe UI, system-ui, sans-serif |
| **Mono** (code) | JetBrains Mono (400, 600) | Consolas, Courier New, monospace |
| **Handwriting** (short notes and sign-offs) | Caveat (600–700) | Segoe Print, cursive |

Use the [local Caveat font](assets/letters/caveat.woff2) for a short personal touch. Keep explanations, navigation, code and progress labels in their regular fonts.

### Google Fonts import
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=JetBrains+Mono:wght@400;600&display=swap">
```

---

## Sizing & Spacing

| Element | Value |
|---|---|
| Body font size | `17px` (desktop), `16px` (mobile) |
| Line height | `1.6` |
| Max content width | `1200px` |
| Reading column | `68ch` max-width |
| Border radius (cards) | `14px` |
| Border radius (buttons) | `999px` (pill) |
| Border radius (chips/badges) | `999px` |
| Border radius (code blocks) | `14px` |


## Layout: one reading column

Every HTML guide, lesson or reference page uses a **single reading column**: one section after another, top to bottom, at the `68ch` reading width. Do not lay out learning content in two or more columns (side-by-side cards, a sidebar beside the text, or a grid of explanation blocks). Learners read in order, and two columns split their attention and make it unclear what to read next.

- Navigation goes in a sticky top bar or a dropdown "On this page" menu, not a permanent sidebar.
- Figures, code blocks and tables may be wider than the text column (up to the `1200px` max width), but they still sit in the single flow, one after another.
- Small grids are fine only for short, scannable items that are not read as prose: a row of chips or stat tiles, buttons, or a gallery of choices. On phones they become one column.
- Comparisons go in a table, not two side-by-side cards.

---

## Page composition

1. **Navigation.** Keep a recognizable page title or a route back to the roadmap, the theme button and any time-sensitive control within reach. Use one disclosure for long section lists. Keep native links for direct entry, keyboard navigation and local files.
2. **Opening landscape.** Put the short introduction over the deep shadow on the left. Keep the figure, summit and sun or moon unobstructed. Use the same focal point on phones, with the image below the copy. Avoid text over the snow and sky. The roadmap uses about 38vw of height on desktop. Utility pages use a more compact cover so the first task is close.
3. **Next step.** Give one action priority. For the roadmap this is the earliest unfinished day. For the tracker, show actual progress and filter controls. For STL, offer a starting section. For the mentor, provide search and spoiler controls.
4. **Reading.** Use 40–56px of vertical breathing room between chapters, 12–18px between related items and 16–24px inside a panel. Align headings and prose to the same parent width. Keep diagrams, code blocks and quiz controls in the reading sequence.
5. **Finish.** Use a clear onward link, a return to the roadmap or a short sign-off. Preserve the personal voice already in the guides.

## Hand-drawn details

- Give a milestone a recognizable object. In the roadmap, a laptop marks C++ practice, an envelope marks the application and a summit flag marks the long-term goal. Keep the text label visible.
- Draw inline SVG symbols in a 96 × 96 viewBox. Use slightly uneven paths, round caps and joins, a navy outline about 3 units wide and two or three flat fills. A thin ivory sticker edge keeps the outline visible at night. Reuse symbols with local `<use>` references so a double-clicked HTML file works offline.
- Keep drawings beside section headings, away from the text. A single looping trail can connect related steps. On phones, stack the links vertically and move the trail with them.
- Use a marker underline, paper tape or pen strokes sparingly. Keep body text on a plain surface. Leave interactive icons such as the theme switch and disclosure arrows simple.
- The roadmap’s inline `.sketchbook` contains symbols for a laptop, backpack, books, letter, campus, summit, alarm clock, compass, magnifier, coffee and video. The tracker has its own set, one per topic: indexed boxes (arrays), name beads (strings), a coupled train (linked lists), pancakes (stacks) and a microphone (mock interview). The `sticker-edge` filter keeps them visible on dark paper. Keep IDs unique per document. The chapter drawings are 92px on desktop and 55–60px on phones. Keep the phone heading below the drawing.
- Mark purely decorative SVGs `aria-hidden="true"` and `focusable="false"`. Keep their pointer events off and their parent link or button keyboard accessible.

## Component patterns

### Buttons
- **Primary**: `background: var(--accent)`, `color: var(--on-accent)`, pill shape
- **Ghost**: transparent background, accent-colored border, accent text
- **Ember (CTA)**: `background: var(--ember)`, `color: var(--on-ember)`

### Cards / Boxes
- `background: var(--surface)`, `border: 1px solid var(--border)`, `border-radius: 14px`, `padding: 16px 18px`

### Callouts
- `background: var(--lav)`, `color: var(--on-lav)`, `border-radius: 14px`, `padding: 18px 24px`

### Hints
- `background: var(--ember-soft)`, `color: var(--ink)`, `border-radius: 10px`, `padding: 10px 14px`

### Hero Sections
- `background: var(--hero-bg)`, `color: var(--hero-fg)`
- Use `--hero-fg-2` for the eyebrow. Choose a short handwritten dedication or an uppercase label with `.1em` letter spacing.
- Stat chips: `background: var(--hero-chip)`, `border: 1px solid var(--hero-line)`

### Tables
- Collapse borders, `padding: 10px 12px`, bottom border per row
- Header: uppercase, `letter-spacing .09em`, `color: var(--muted)`

### Badges / Level Tags
- Easy: `--lav` background
- Medium: ember-soft background with ember border
- Hard: ink background, bg text (inverted)

---

## Data structures by hand (work in progress)

`Google STEP/data_structures.html` and the pages in `Google STEP/zz_Backend/structures/` use the same palette with a rounder shape: pill controls and 28px cards. Their rules are in `AGENTS.md`, “Data structures by hand” and “Lantern Line”.

## Accessibility

- Aim for at least 4.5:1 contrast for normal text and 3:1 for essential control boundaries and focus indicators. Test both themes, including active, disabled, error and success states. Include words or icons with every color signal.
- Keep page-wide scrolling vertical at 320px. Let a long code sample or diagram scroll inside its own labeled region. Use at least 44px touch targets for primary controls.
- Dark mode supported via `prefers-color-scheme: dark` and `data-theme` attribute
- Use a 3px visible focus outline in `--accent` with a 3px offset. On dark hero artwork use `--hero-fg`.
- Reduced motion: disables all animations and transitions
- Text size adjust: `100%`
- Safe area insets respected for mobile notches
- Guide text selection uses `--accent` with `--on-accent`. Over a landscape use `--ember` with `--on-ember`. Preserve the shared translucent selection for transparent editor overlays and the shared defaults on learner pages.
- Theme controls: use sun/moon SVG icons rather than emojis, a minimum 44px hit target, a visible focus outline, and an accessible label/title describing the next action (for example, "Switch to dark mode").
