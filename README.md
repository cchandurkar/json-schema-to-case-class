# json-schema-to-case-class

Convert complex JSON Schema to [Scala Case Classes](https://docs.scala-lang.org/tour/case-classes.html).
This repository is an npm workspace with two packages:

| Package | Path | Description |
|---|---|---|
| [`json-schema-to-case-class`](packages/core) | `packages/core` | The converter library and the `js2cc` CLI. Published to npm. Works in Node.js and browsers. |
| `json-schema-to-case-class-ui` | `packages/ui` | The Angular web app, [live here](https://cchandurkar.github.io/json-schema-to-case-class/). Private, never published to npm. |

For library and CLI usage, configuration and examples, see the [core README](packages/core/README.md).

## Requirements
Node.js `^22.22.3`, `^24.15.0` or newer (the Angular 22 requirement), and npm 10+. An `.nvmrc` is included.

## Development

```bash
npm install            # installs both packages and links them together
npm run setup-dev-env  # optional: installs the git hooks (husky)
```

| Command | What it does |
|---|---|
| `npm test` | Runs the unit tests of every package. |
| `npm run lint` | Lints every package that has a linter. |
| `npm run build` | Builds the library (Node, ES6 and browser bundle), then the UI. |
| `npm run build:core` | Builds only the library. |
| `npm run build:ui` | Builds the library's Node output, then the UI. |
| `npm start` | Serves the UI on http://localhost:4200 against the local library sources. |

The UI depends on the library through the workspace link, so it always uses the code in `packages/core`.
The library's `lib/` output is rebuilt automatically before the UI is started, built or tested.

## Publishing

Only the library is published. The workspace root and the UI are `"private": true`, and the library's
`files` field only ships `lib/` and `dist/`.

```bash
npm run build:core
npm pack --workspace json-schema-to-case-class   # inspect the tarball
npm publish --workspace json-schema-to-case-class
```

Deploying the UI to GitHub Pages is a separate, manual step: `npm run build-n-deploy -w json-schema-to-case-class-ui`.

## License
MIT
