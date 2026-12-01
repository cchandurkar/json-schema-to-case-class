# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Scala/JVM developers who paste a JSON Schema (typically 50-300 lines, from an API, Avro or OpenAPI source) and copy generated case classes into a codebase. A secondary group is first-timers who arrive from npm or GitHub for a one-off conversion. (Confirmed by the user.)

## Product Purpose
Case Class Generator converts JSON Schema into Scala case classes in the browser, live, beside the input. It is the web front end of the `json-schema-to-case-class` library (`packages/core`), live at https://cchandurkar.github.io/json-schema-to-case-class/. Success is a developer copying correct, idiomatic Scala within seconds of pasting a schema.

## Positioning
The converter handles real-world schemas: local and remote `$ref`s, nested objects, `allOf`, enumerations, constraint assertions, `Option[]` wrapping and naming conventions, and it exposes every option the library has. It runs entirely client-side.

## Operating Context
Used at a desk, inside a development workflow, often next to an IDE. The input is a JSON editor (Ace), the output is highlighted Scala (highlight.js). Schemas fail in practice (broken `$ref`s, invalid JSON), so error handling is a core path, not an edge case.

## Capabilities and Constraints
- Three-pane flow on desktop: settings, JSON input, Scala output.
- Features that must all remain: ten built-in examples, import by URL, upload and drag-and-drop of a file, clear editor, indent/minify JSON, every converter option (nested depth, `Option[]` mode, parse references, Scaladoc, validations, enumerations, default generic type, class and parameter text cases, top-level class name), copy output, download as `.scala`.
- Angular 22 app, zoneless, signals, Bootstrap 4 CSS only (no Bootstrap JS), `@angular/cdk` for menus, overlays and dialogs.
- The converter only runs on the allow-listed hosts (see `ConversionService`).
- Light and dark themes are wanted: follow the OS setting, with a header toggle that remembers the choice.

## Brand Commitments
The monospaced wordmark `case class Generator( File ▾ )`, with the File menu inside the parentheses, is the one authored identity idea and stays. Everything else about the visual identity is open to replacement (the blue header and Bootstrap look are the old world, not commitments).

## Evidence on Hand
Ten real example schemas in `src/app/examples/`. A critique of the previous UI is saved under `.impeccable/critique/`. No testimonials, usage numbers or benchmarks exist; none may be invented.

## Product Principles
- The generated code is the product; every pixel serves getting it correct and into the clipboard.
- Failure states are a design centre: a broken schema must explain itself and point to the line.
- Nothing is hidden behind configuration the user hasn't seen the effect of.
- Works for the keyboard and the screen reader as well as the mouse.
- It stays a fast, honest utility: no marketing chrome in the tool.

## Accessibility & Inclusion
Text must meet WCAG AA in both themes. Meaning is never carried by color alone. All controls are keyboard reachable with visible focus. Respect `prefers-reduced-motion` and `prefers-color-scheme`.
