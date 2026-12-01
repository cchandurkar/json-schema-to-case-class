# json-schema-to-case-class-ui

Angular 22 web app for [json-schema-to-case-class](../core). Live at https://cchandurkar.github.io/json-schema-to-case-class/.

This package is private and is never published to npm. It consumes the library from the sibling `packages/core` workspace.

## Commands (run from the repository root, or from this folder)

| Command | |
|---|---|
| `npm start` | Dev server on http://localhost:4200. |
| `npm run build` | Production build into `dist/ui`. |
| `npm test` | Unit tests (Vitest + jsdom). |
| `npm run build:ghpages` | Production build plus pre-rendering (needs Chrome, see below). |
| `npm run publish:ghpages` | Pushes `dist/ui` to GitHub Pages (needs `GH_TOKEN`). |

`prestart`, `prebuild` and `pretest` build the library's `lib/` output first.

Pre-rendering uses Puppeteer. If Chrome was not downloaded on install, point it at an existing one:
`PUPPETEER_EXECUTABLE_PATH="/path/to/chrome" npm run build:ghpages`.

## Architecture
- Standalone, signal-based components with `OnPush` change detection; the app is **zoneless** (no `zone.js`).
- State lives in signals in `AppComponent`. Conversion is derived from them: `toObservable` + `switchMap` re-runs
  `ConversionService.convert` on every change and drops stale results. While a schema has a problem the last valid output
  stays on screen (marked stale). The service reports failures as data, with the line they refer to, and never throws.
- Forms are reactive and typed (`SettingsComponent`, `ImportUrlDialogComponent`). The options and the theme are remembered
  in `localStorage`.
- **Design system:** all visual decisions are CSS variables in `src/styles.scss` (light and dark, every text pair checked at
  WCAG AA). There is no CSS framework: buttons, switches, the segmented control, fields, menus and the dialog are plain
  styled web controls. See `DESIGN.md`.
- Menus, the import dialog and the overlays use `@angular/cdk` (`menu`, `dialog`, `layout`) for focus handling, keyboard
  support and positioning.
- Both editors are Ace (`ace-editor` is a small in-repo wrapper that replaces `ng12-ace-editor`), sharing one token palette.
  The output editor washes the lines an edit changed (the signature move).
- Icons are [Lucide](https://lucide.dev), drawn by `IconComponent`; the font is JetBrains Mono (self-hosted) with the system
  sans for prose.
- Analytics goes through the modular Firebase SDK (`AnalyticsService`), replacing `@angular/fire/compat`.
- `strict` and `strictTemplates` are on.

`PRODUCT.md` records the product truth (users, purpose, constraints) that design decisions are checked against.
