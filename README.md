# json-schema-to-case-class
A library and CLI to convert complex JSON Schema to [Scala Case Classes](https://docs.scala-lang.org/tour/case-classes.html). Supports both NodeJs and Browser environments.

![NPM Downloads](https://img.shields.io/npm/d18m/json-schema-to-case-class?style=flat-square)
![Build Status](https://github.com/cchandurkar/json-schema-to-case-class/actions/workflows/build-and-deploy.yml/badge.svg?branch=main)
[![npm version](https://badge.fury.io/js/json-schema-to-case-class.svg)](https://badge.fury.io/js/json-schema-to-case-class)
[![License](https://img.shields.io/npm/l/json-schema-to-case-class.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)

#### [**Try Online Editor**](https://cchandurkar.github.io/json-schema-to-case-class/?q=3)
<a href="https://cchandurkar.github.io/json-schema-to-case-class/?q=3" target="_blank"><img src="https://cchandurkar.github.io/json-schema-to-case-class/assets/media/screenshot.jpg"></a>

 

### Example
<table width="100%">
<tr>
<th>
JSON Schema                             
</th>
<th>
Generated Scala Case Classes
</th>
</tr>
<tr>
<td>
<pre>
{
  "title": "Product",
  "type": "object",
  "required": [ "productId", "productName", "price" ],
  "properties": {
    "productId": { "type": "integer" },
    "productName": { "type": "string" },
    "price": { "type": "number" },
    "tags": {
      "type": "array",
      "items": { "type": "string" }
    },
    "dimensions": {
      "type": "object",
      "properties": {
        "length": { "type": "number" },
        "width": { "type": "number" },
        "height": { "type": "number" }
      }
    }
  }
}
</pre>
</td>
<td>
<pre>
case class Product (
   productId: Int,
   productName: String,
   price: Double,
   tags: Option[List[String]],
   dimensions: Option[Dimensions]
)
</pre>
<pre>
case class Dimensions (
   length: Option[Double],
   width: Option[Double],
   height: Option[Double]
)
</pre>
</td>
</tr>
</table>

### Features
1. Resolve local as well as remote schema references.
2. Handle nested JSON schema objects.
3. Can wrap optional fields in `Option[]`.
4. Support constraint validations through assertion.
5. Generate scaladoc based on the `description` provided in JSON Schema.
6. Support various text cases for case class and parameter names.
7. Can default to provided generic type. (default `Any`) 
8. Can build `Enumeration` objects for properties with `enum` field.


### Installing
```npm install --save json-schema-to-case-class```

[![NPM](https://nodei.co/npm/json-schema-to-case-class.png?compact=true)](https://nodei.co/npm/json-schema-to-case-class/)

## Usage - Node

For NodeJs (TypeScript):
```typescript
import { convert, IConfig } from 'json-schema-to-case-class'

const mySchema: any = { ... };
const config: IConfig = { ... };  // <-- Optional

// With default configuration:
convert( mySchema )
  .then( result => console.log(result) )
  .catch( err => console.error(err) )

// With custom configuration:
convert( mySchema, config )
  .then( result => console.log(result) )
  .catch( err => console.error(err) )
```

For NodeJs (JavaScript):
```javascript
const { convert } = require('json-schema-to-case-class');
// OR
const SchemaConverter = require('json-schema-to-case-class');
SchemaConverter.convert( mySchema, config );
```

### Browser bundlers
The library has a `browser` entry that swaps `log4js` for a tiny console logger, so modern bundlers (esbuild, Vite, webpack 5)
can bundle it. Its dependency `@apidevtools/json-schema-ref-parser` expects a global `Buffer` in browsers,
so add a polyfill (for example the [`buffer`](https://www.npmjs.com/package/buffer) package):
```javascript
import { Buffer } from 'buffer';
globalThis.Buffer ??= Buffer;
```
Check [packages/ui](https://github.com/cchandurkar/json-schema-to-case-class/tree/main/packages/ui) for a working Angular setup
and [webpack.config.js](https://github.com/cchandurkar/json-schema-to-case-class/blob/main/packages/core/webpack.config.js) for the webpack one.

## Usage - Prebuilt Bundle

For browser: If you are using the prebuild bundle, it has all the APIs under `SchemaConverter` global object:
```javascript
SchemaConverter.convert( mySchema, config )
```

## Configuration

It is optional to pass configuration object. Every configuration setting is optional as well. When not passed, default kicks-in.  `IConfig`:

| Name                  | Type    | Description                                                                                                                                                                                                                             | Default     |
|-----------------------|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------|
| maxDepth              | number  | Parses nested schema objects upto the depth = maxDepth. Pass 0 for no limit on depth.                                                                                                                                                   | 0           |
| optionSetting         | string  | Setting to wrap optional parameters in `Option[]`.<br>1. "useOptions" - Wrap optional parameters in `Option[]`<br>2. "useOptionsForAll" - Wrapp all parameters in `Option[]`<br>3. "noOptions" - Don't wrap any parameter in `Option[]` | useOptions  |
| classNameTextCase     | string  | Text case for case class title. Could be one of:<br>camelCase, capitalCase, constantCase, dotCase, headerCase, noCase, paramCase, pascalCase, pathCase, sentenceCase, snakeCase                                                         | pascalCase  |
| classParamsTextCase   | string  | Text case for case class parameters. Could be one of above.                                                                                                                                                                             | snakeCase   |
| topLevelCaseClassName | string  | This config kicks-in only if top level schema object does not have 'title' property.                                                                                                                                                    | MyCaseClass |
| defaultGenericType    | string  | Case class parameter type when `type` information not available from the schema or if we are converting partial schema using `maxDepth` setting.                                                                                        | Any         |
| parseRefs             | boolean | Whether to resolve the local or remote schema references ($ref).                                                                                                                                                                        | true        |
| generateComments      | boolean | Whether to generate scaladoc-like comments for the case class generated.                                                                                                                                                                | false       |
| generateValidations   | boolean | Whether to generate validations in the form of assertions in case class body.                                                                                                                                                           | false       |
| generateEnumerations  | boolean | Whether to generate enumerations for `enum` fields. It generates an object extending scala's `Enumeration` class and use it in parameter type.                                                                                          | false       |

## CLI

It also comes with the CLI. Install the package globally and run:

```bash
js2cc --help
```
OR use with npx

```bash
npx js2cc --help
```

```bash
Usage: js2cc <src> [options]

Convert JSON schemas into scala case class

Arguments:
  src                                       Path to json schema. It must be a local file. Support for reading URLs will be added in future version.

Options:
  -v, --version                             Library version
  -d, --max-depth <number>                  Maximum depth to parse nested JSON schema (default: 0)
  -s, --option-setting <type>               Wrap non-required fields in `Option` (choices: "noOptions", "useOptions", "useOptionsForAll", default: "useOptions")
  -n, --top-level-case-class-name <string>  Name of the top-level case class (Applies only if JSON schema does not have top-level `title` property. (default: "MyCaseClass")
  -d, --default-generic-type <string>       Default generic type for unparsable data types (default: "Any")
  -p, --parse-refs                          Parse local and remote references (default: true)
  -c, --generate-comments                   Generate scaladoc comments (default: false)
  -v, --generate-validations                Generate assertions from validations in JSON schema (default: false)
  -e, --generate-enumerations               Generate enumerations (default: false)
  -o, --output <string>                     File name to write output to. If not provided, output will be written to console. (default: false)
  -D, --debug                               Write more detailed output to console (default: false)
  -h, --help                                display help for command

Example call:
  $ js2cc ./local/sample-schema.json -n Person -s useOptions -o sample-output.scala --debug
```

## Browser Support
This library supports recent versions of every major web browsers. Refer to the browserified build `dist/js2cc.min.js` that you can directly use in `<script />` tag of HTML page. It already bundles all the required polyfills. 

## Limitations
- Schema Compositions - It currently only supports `allOf`. Support for `anyOf` and `oneOf` will be added in future releases. 

## Contributing
All contributions, enhancements, and bug-fixes are welcome. Open an issue or create a pull request.

## Repository layout
This repository is an npm workspace with two packages:

| Package | Path | Description |
|---|---|---|
| [`json-schema-to-case-class`](packages/core) | `packages/core` | The converter library and the `js2cc` CLI. Published to npm. Works in Node.js and browsers. |
| `json-schema-to-case-class-ui` | `packages/ui` | The Angular web app, [live here](https://cchandurkar.github.io/json-schema-to-case-class/). Private, never published to npm. |

## Requirements
Node.js `^22.22.3`, `^24.15.0` or newer (the Angular 22 requirement), and npm 10+. An `.nvmrc` is included.

## Development

```bash
git clone https://github.com/cchandurkar/json-schema-to-case-class.git
cd json-schema-to-case-class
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

To work on one package, add `-w`, for example `npm test -w json-schema-to-case-class` or `npm run lint:fix -w json-schema-to-case-class`.

## Publishing

Only the library is published. The workspace root and the UI are `"private": true`, and the library's
`files` field only ships `lib/` and `dist/`. The root README is copied into the package when it is packed.

```bash
npm run build:core
npm pack --workspace json-schema-to-case-class   # inspect the tarball
npm publish --workspace json-schema-to-case-class
```

Deploying the UI to GitHub Pages is a separate, manual step: `npm run build-n-deploy -w json-schema-to-case-class-ui`.

## License
MIT
