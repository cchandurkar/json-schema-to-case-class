---
name: Case Class Generator
description: A JSON Schema to Scala converter that looks like the code it makes; mono-led, flat, neutral grounds, one blue accent and a solid blue header.
colors:
  ground: "#f6f6f7"
  panel: "#ffffff"
  raised: "#eeeef0"
  fill: "#e2e5eb"
  fill-hover: "#d6dae3"
  line: "#e1e1e5"
  line-strong: "#c5c5cc"
  control: "#767680"
  ink: "#1b1b1f"
  ink-2: "#55555e"
  accent: "#2a6db0"
  on-accent-fill: "#ffffff"
  accent-fill-hover: "#235c94"
  header-bg: "#2a6db0"
  header-fg: "#ffffff"
  ok: "#1f7a3a"
  warn: "#8a5300"
  warn-bg: "#fdf3e1"
  err: "#b3261e"
  err-bg: "#fdecea"
  syn-keyword: "#c42b26"
  syn-key: "#0b6b86"
  syn-string: "#2b7a31"
  syn-number: "#8a4a00"
  syn-comment: "#566e77"
  ground-dark: "#1e1e21"
  panel-dark: "#18181b"
  raised-dark: "#26262a"
  fill-dark: "#33333a"
  fill-hover-dark: "#3f3f47"
  line-dark: "#34343a"
  line-strong-dark: "#4b4b53"
  control-dark: "#868692"
  ink-dark: "#ececf0"
  ink-2-dark: "#a6a6b0"
  accent-dark: "#80b9ef"
  on-accent-fill-dark: "#06142b"
  accent-fill-hover-dark: "#94c4f2"
  header-bg-dark: "#1c4a78"
  ok-dark: "#7fd58e"
  warn-dark: "#f2b45e"
  warn-bg-dark: "#2b2210"
  err-dark: "#ff8a80"
  err-bg-dark: "#301a1a"
  syn-keyword-dark: "#ff7a72"
  syn-key-dark: "#5cc8e6"
  syn-string-dark: "#86d68f"
  syn-number-dark: "#f2b45e"
  syn-comment-dark: "#8da5ad"
typography:
  wordmark:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "14px"
    fontWeight: 600
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1
  caption:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.45
  code:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.6
  mono-label:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1
rounded:
  control: "4px"
  menu: "6px"
  dialog: "8px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "28px"
  button-hover:
    backgroundColor: "{colors.fill-hover}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent-fill}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "28px"
  button-primary-hover:
    backgroundColor: "{colors.accent-fill-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "28px"
  button-icon:
    width: "28px"
    height: "28px"
    rounded: "{rounded.control}"
  input:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 8px"
    height: "28px"
  switch:
    backgroundColor: "{colors.control}"
    rounded: "{rounded.pill}"
    width: "30px"
    height: "18px"
  switch-checked:
    backgroundColor: "{colors.accent}"
  segmented:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "26px"
  segmented-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent-fill}"
    height: "26px"
  header:
    backgroundColor: "{colors.header-bg}"
    textColor: "{colors.header-fg}"
    typography: "{typography.wordmark}"
    height: "44px"
    padding: "0 12px 0 16px"
  menu:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.menu}"
    padding: "4px"
  menu-item:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "28px"
    padding: "0 8px"
  dialog:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.dialog}"
    width: "460px"
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    rounded: "{rounded.control}"
    padding: "4px 8px"
  pane-head:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-2}"
    typography: "{typography.mono-label}"
    height: "36px"
    padding: "0 8px 0 12px"
  problem-error:
    backgroundColor: "{colors.err-bg}"
    textColor: "{colors.ink-2}"
    padding: "10px 12px"
  problem-warning:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.ink-2}"
    padding: "10px 12px"
  status-bar:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-2}"
    typography: "{typography.caption}"
    height: "24px"
    padding: "0 12px"
---

# Design System: Case Class Generator

## Overview

**Creative North Star: "The Code Mirror"**

The tool looks like the code it makes. The monospaced wordmark `case class Generator( File )` sets the voice: identifiers, pane file names and counts are set in mono; prose, labels and headings in the system sans. The grounds are normal neutrals, white and cool grays in light and charcoal in dark, with one blue accent and a solid blue header carrying white text. There is no framework chrome: every control is a real web control restyled from tokens.

The whole design is flat. There are no box-shadows, no gradients and almost no divider lines: the header, pane heads, settings groups, status bar, compact tabs and dialog footer are all separated by fill alone. The sidebar is Raised, the schema panel is Panel, the output pane is the page ground. Buttons and fields are filled with a gray fill rather than outlined; overlays are solid with a 1px outline.

The density is a working developer's: a 44px header, 36px pane heads, 28px controls, a 24px status bar, 13px UI text and 13.5px code on a 4px grid. Controls are standard (segmented radio group, switch checkbox, native select and number input); the world lends type, palette and density, never a terminal costume.

Light and dark are two token sets, `:root` and `:root[data-theme='dark']`. They follow the OS, with a header toggle remembered in localStorage and applied by an inline script in `index.html` before first paint.

**Key Characteristics:**
- Mono for code, wordmark, file-name labels and counts; system sans for everything prose.
- Neutral grounds in both themes; one blue accent for focus, selection, links, the change-wash and every filled control.
- A solid blue header with white text, the only large saturated surface.
- Flat: fill steps (raised, panel, ground, fill) instead of shadows, gradients or rules.
- One Ace palette shared by the JSON input and Scala output editors, driven by CSS variables.
- Lucide icons via IconComponent at a 1.75 stroke.

## Colors

Neutral cool-gray grounds, one blue, and a blue header; red survives only as language (syntax keywords) and error.

### Primary
- **Interface Blue** (#2a6db0 light, #80b9ef dark; `--accent`, `--focus`, `--accent-fill`): focus ring, links, text selection base, dashed drop-zone outline, and the fill of the primary button, the on switch and the selected segment. Text on those fills is `--on-accent-fill` (#ffffff light, #06142b dark). Hover on a filled control is `--accent-fill-hover` (a 16% mix toward black in light, toward white in dark). Its translucent forms are `--wash` (14% light, 20% dark; the output change-wash) and `--selection` (22% light, 32% dark; text selection in the page and editors).
- **Header Blue** (#2a6db0 light, #1c4a78 dark; `--header-bg`): the solid header. Text, wordmark keyword and focus outline on it are white (`--header-fg`, `--header-kw`); hover is a 16% white veil (`--header-hover`) and the File trigger's outline is 70% white (`--header-border`).

### Neutral
- **Ink** (#1b1b1f / #ececf0; `--ink`): body text, tooltip fill.
- **Ink 2** (#55555e / #a6a6b0; `--ink-2`): secondary text, pane labels, punctuation.
- **Ground** (#f6f6f7 / #1e1e21; `--bg`): page background and the output pane.
- **Panel** (#ffffff / #18181b; `--panel`): the JSON schema pane, menus, dialog, popovers, switch thumb.
- **Raised** (#eeeef0 / #26262a; `--raised`): sidebar (settings), pane heads, status bar, compact tab strip, dialog footer, menu hover.
- **Fill** (#e2e5eb / #33333a; `--fill`) and **Fill Hover** (#d6dae3 / #3f3f47; `--fill-hover`): buttons, field and select backgrounds, the segmented track.
- **Line** (#e1e1e5 / #34343a) and **Line Strong** (#c5c5cc / #4b4b53): Line Strong is the 1px outline of overlays (menu, dialog, popover, Ace tooltip, stale note) and the scrollbar thumb; Line is left only on menu separators, problem rows and the Ace indent guides.
- **Control** (#767680 / #868692; `--control`): the non-text-contrast edge: the off switch track, the (?) help icon. At least 3:1 against its ground in both themes.

### Status and syntax
- **OK** (#1f7a3a / #7fd58e), **Warn** (#8a5300 / #f2b45e) with **Warn Bg** (#fdf3e1 / #2b2210), **Error** (#b3261e / #ff8a80) with **Error Bg** (#fdecea / #301a1a): status bar, problem rows, gutter markers, invalid field underline. Always paired with an icon or word.
- Syntax: keyword is Scala Red (#c42b26 / #ff7a72), key is teal (#0b6b86 / #5cc8e6), string #2b7a31 / #86d68f, number #8a4a00 / #f2b45e, comment #566e77 / #8da5ad (italic). These are syntax colours only; they are not interface colours.

### Named Rules
**The One Blue Rule.** Blue is the only interface hue: focus, selection, links, wash and every filled control. Red and teal live in code (keywords, JSON keys) and red additionally means error; neither is ever used for interaction state or brand.
**The Fill-Not-Rule Rule.** Regions and controls are told apart by a fill step, not a divider line. Do not add a hairline where a fill change can do the job.
**The Quiet Border Rule.** A field is a Fill surface with a 1px `--field-border` border, barely there (about 1.1:1 against the fill) so the form stays calm and flat. The border gets stronger when it matters: `--line-strong` on hover, the accent on focus, Error when invalid. The field's label and placeholder identify it; where a stricter 3:1 edge is required, use `--control`.

## Typography

**Sans:** system-ui stack (`-apple-system`, Segoe UI, Roboto, Helvetica Neue)
**Mono:** JetBrains Mono Variable, self-hosted via @fontsource-variable, with ui-monospace, SF Mono, Menlo, Consolas fallbacks

**Character:** The platform's own sans keeps the tool quiet; the mono carries identity and everything that is code.

### Hierarchy
- **Wordmark** (mono 600, 15px, line-height 1, -0.01em): header only, white on blue.
- **Code** (mono 400, 13.5px, 1.6; gutter 11.5px; ligatures off): both Ace editors.
- **Title** (sans 600, 14px): dialog title.
- **Body** (sans 400, 13px, 1.45): default UI text; also the select, input and button size.
- **Label** (sans 500, 13px): buttons, field labels, switch labels, menu items; segmented labels at 12px.
- **Group head** (sans 600, 12px): collapsible settings group buttons.
- **Caption** (sans 400, 12px): hints, status bar, tooltips (500).
- **Mono label** (mono 500, 12px): pane file names; header File trigger at 13px; menu section labels at 11px.
- **Counts and summaries** (mono 400, 11-12px): pane counts, the closed group's current values, status bar figures.

### Named Rules
**The Identifier Rule.** If it is an identifier, a file name or a count, set it in mono. If it is a sentence, set it in sans.

## Layout

A full-height shell (100dvh, no page scroll) of header, panes, status bar. Desktop is one horizontal split: settings (280px, 240 to 400) then a 50/50 split of JSON input and Scala output (each min 25%), with 1px transparent gutters and no grip icon, so panes meet at their fill edges. Settings is grouped under collapsible heads (Output style, Parsing, Naming), 34px head rows, 10px gap in group bodies, 12px side padding. Spacing runs on a 4px grid (4, 8, 12, 16, 20).

Below 860px the three panes show one at a time behind an Input / Output / Settings segmented switch in a raised strip (8px 12px padding). Under `(pointer: coarse), (max-width: 860px)` touch targets grow: buttons, inputs, segments and menu items to 36px (settings segments 40px, group heads and switch rows 44px); switch to 40x24. Header text links hide below 520px.

## Elevation & Depth

Flat, with no box-shadows and no gradients. Depth is carried by fill alone: header blue, then Raised (sidebar, pane heads, status bar), Panel (schema pane), Ground (output pane), with Fill reserved for controls. Floating layers (menus, popovers, the dialog, the stale note, Ace tooltips) are a solid Panel or Raised surface with a 1px Line Strong outline; the custom tooltip is a solid Ink bubble.

### Named Rules
**The Flat Rule.** Nothing casts a shadow or carries a gradient. A layer that floats is recognised by its solid fill and 1px `--line-strong` outline, not by blur.

## Shapes

Square-leaning and technical: 4px radius on controls, tooltips, menu items and the segmented track; 6px on menus and popovers; 8px on the dialog; the switch (999px, circular thumb) and the round (?) help button are the only round shapes. Fields are filled with a square-bottomed shape (4px top corners, 0 bottom) so the underline sits flush. Borders are 1px; most controls have none.

## Components

### Header
Solid Header Blue strip, 44px, white text. Wordmark left with the File menu trigger inside the parentheses (transparent and borderless, 26px, mono 13px; it gets a hover veil), then GitHub / npm links (each a 16px solid brand logo from Simple Icons before its name; below 860px the names are hidden and the logos stand alone as 36px targets), About menu and theme toggle on the right. Hover on any header button or link is a 16% white veil; focus outline is white. No bottom border.

### Buttons
- **Default:** Fill background, no visible border, 4px radius, 28px high, 0 10px padding, sans 500 13px, 120ms ease-out transitions. Hover is Fill Hover. Disabled is 50% opacity.
- **Primary:** Accent fill and border, `--on-accent-fill` text; hover `--accent-fill-hover`. Copy is the primary button.
- **Ghost:** transparent fill and border. **Icon:** 28px square, no padding.
- **Pane actions:** 26px high inside pane heads.

### Switch
30x18 pill, `--control` track off, accent fill on, Panel thumb sliding 12px over 150ms ease-out. Rows pair a 500-weight label with the switch at the end.

### Segmented control
Radio group as a filled track (Fill, 4px radius, no outline), 26px segments, 12px 500 labels; hover Fill Hover; the selected segment is accent fill with `--on-accent-fill` text; keyboard focus draws an inset 2px focus ring. Used for choices and for the compact Input / Output / Settings switch.

### Fields and selects
28px high, Fill background, 1px `--field-border` border, 4px radius, 8px padding. Hover darkens the border to Line Strong; focus switches it to the accent with the 2px ring flush; `aria-invalid` turns it Error. Selects are native with a custom 10px chevron (24px right padding). Fields that take identifiers use mono 12.5px. Labels sit above, each followed by its (?) help button. A setting whose value has an effect worth stating shows it inside the field as an affix (a depth of 0 shows "no limit"). An invalid value shows its message in Error with an icon and `role="alert"`.

### Help button
A 22px round (?) button after a setting's label (36px on touch), icon in `--control`, going to Ink on hover or open. It opens a short popover on click, tap, Enter or Space, never on hover, and closes on Escape or an outside click with focus staying on the button. The popover is a Panel surface, 1px Line Strong outline, 6px radius, 12px text, max 240px. The same text is also the control's visually hidden `aria-describedby` description. Settings carry no inline descriptions: each explanation lives behind its (?).

### Tooltip
A custom bubble (`appTooltip`) replaces the browser's `title` tooltip on icon-only buttons. Solid Ink fill, Panel text, 12px sans 500, 4px radius, 120ms fade with a 2px rise. It appears below the control after a hover delay, or at once on keyboard focus, and goes away on leave, blur, click or Escape. The button keeps its own `aria-label`, so the bubble is hidden from assistive tech.

### Menu
Panel surface, 1px Line Strong outline, 6px radius, 4px padding, min 200px, max 70vh. Items are 28px, 4px radius, hover and focus on Raised, focus adds an inset 2px focus ring, the current item is 600 weight. Separators are 1px Line; section labels are mono 11px Ink 2.

### Dialog
460px (92vw max) Panel surface, 1px Line Strong outline, 8px radius. Body has 20px padding and 14px gap; the footer is a Raised strip (no top rule), right-aligned actions at 8px gap. Inline error is Error Bg with a 1px Error border.

### Pane head
Raised strip, 36px (output wraps to min 36px), no rules, 12px left and 8px right padding. Holds a mono file-name label (`schema.json`, `Product.scala`), mono counts after a middle-dot, and the pane's actions. The settings head is the same strip in the sidebar's Raised fill.

### Problems panel
Sits between the output head and the code, capped at 40% height and scrolling. Each problem is a row with a Lucide icon, bold lead and Ink 2 detail on Error Bg or Warn Bg, 10px 12px padding. The input pane shows a single-line problem strip in Error Bg. The gutter marks the line and clicking a problem jumps there. While the schema is broken the last good output stays, dimmed to 45% opacity, with a small Raised "stale" note at top right with a Line Strong outline.

### Status bar
24px Raised strip, no rule, 12px sans in Ink 2: validity (icon plus word, coloured OK / Error / Warn), problem counts, stats in mono, version.

### Output change-wash (signature)
When an option edit changes the output, the changed lines tint with `--wash` (blue) and fade to nothing over about 1.2s on `cubic-bezier(0.16, 1, 0.3, 1)`. The wash is skipped when reduced motion is set or when more than 60% of lines changed, where it would only be noise.

## Do's and Don'ts

### Do:
- **Do** take every color, radius and size from the `:root` tokens; both themes must define the same set.
- **Do** separate regions by fill (Raised, Panel, Ground, Fill) and keep text pairs at WCAG AA and control edges at 3:1 in both themes.
- **Do** use `--accent-fill` with `--on-accent-fill` for filled controls (primary button, switch on, selected segment), and a barely-there `--field-border` for fields.
- **Do** pair every status color with an icon or word.
- **Do** set identifiers, file names and counts in mono, prose in sans.
- **Do** keep focus visible: 2px focus outline, 1px offset (0 on fields, inset on menu items and segments, white on the header).
- **Do** give floating layers a solid fill and a 1px `--line-strong` outline.
- **Do** honor `prefers-reduced-motion` (durations collapse to 0.01ms) and enlarge targets for coarse pointers.

### Don't:
- **Don't** add box-shadows or gradients; the system is flat.
- **Don't** use Scala Red or teal for focus, selection, change or buttons; they are syntax colors, and red is also error.
- **Don't** add divider lines between panes, bars or groups where a fill step already separates them.
- **Don't** reintroduce a CSS framework, pill buttons or floating icon buttons.
- **Don't** hard-code hex values in components; Ace colors flow through the shared variables.
- **Don't** let the wash run on near-total rewrites or under reduced motion.
