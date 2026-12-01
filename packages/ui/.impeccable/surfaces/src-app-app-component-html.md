---
version: 1
slug: "src-app-app-component-html"
primary_target: "src/app/app.component.html"
related_targets: []
---

# Surface: Case Class Generator tool screen (Operate)

Scope: the whole single-screen app (header, settings, JSON input, Scala output, status bar, import dialog). Visitor mode: Operate. Audience: Scala/JVM developers converting JSON Schema (PRODUCT.md). Task: paste or pick a schema, tune options, copy correct Scala; when it fails, find and fix the line fast.

Selected direction: code-native, mono-led. Pinned by the user ("Code-native, mono-led", keep the wordmark, the three-pane flow and every feature; light and dark following the OS with a toggle). Success: a developer copies correct code in seconds and a broken schema explains itself.

Boundaries: no feature removed; converter behavior untouched; Operate rules apply (the world lends type, palette, density and one signature move; layout and controls stay standard web controls, never a terminal costume).

## Direction contract

THESIS: A tool that looks like the code it makes. The monospaced wordmark `case class Generator( File )` sets the voice: identifiers, panes and option keys are set in mono, prose in the system sans. Refuses the Bootstrap admin template: no pills, no pop-over error dots, no floating icon buttons, no shadows.

OWN-WORLD: Normal neutral grounds in light (white, cool grays) and dark (charcoal), one blue accent (#2a6db0 light, #80b9ef dark) and a solid blue header (#2a6db0 light, #1c4a78 dark) with white text. Flat: no shadows, no gradients and no divider lines; surfaces are told apart by fill (sidebar raised, schema panel, output ground). Filled controls take the accent: primary button, switch on, selected segment. Inputs and selects are filled with a 1px underline so their edge stays at 3:1. 4px radius, 13px UI and 13.5px code at a 4px grid. System sans for prose, one mono (JetBrains Mono) for code, wordmark, pane file-names and counts. Overlays (menus, popovers, dialog, tooltips) are solid with a 1px outline. Icons are Lucide, one stroke weight. One highlight engine (Ace) for both panes with a shared token palette.

STORY: Open the app and see a working conversion beside the schema; every setting names the library option it sets. Change an option and the exact output lines it changed wash in for a moment. Break the schema and the output pane keeps the last good result dimmed under an inline problems panel that names the problem in plain words, marks the line in the editor gutter and jumps there on click. Copy is a labelled button that confirms.

FIRST VIEWPORT (1440x900): 44px header: wordmark left with the File menu inside the parentheses, GitHub / npm text links, an About menu, and the theme toggle right. Below, three panes under one split: settings 280px (grouped: Output style, Parsing, Naming; Naming collapsed), JSON input with its `schema.json` tab-like label, Examples menu and format buttons, and the Scala output headed `Product.scala` with class and field counts, a labelled Copy and a Download. 24px status bar along the bottom: validity, problem counts, stats and version. Signature move: the output change-wash (changed lines fade from an accent tint to nothing in ~1.2s, exponential ease-out, skipped when most of the output changed or reduced motion is set). Below 860px the three panes become one at a time behind an Input / Output / Settings segmented switch.

FORM: Operate app shell, three-pane editor layout with a status bar (the category standard, rebuilt in this world's type, palette and density). seed: none (pinned) - "Code-native, mono-led".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
