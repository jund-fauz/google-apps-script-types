# google-apps-script-types

[![JSR](https://jsr.io/badges/@jund-fauz/google-apps-script-types)](https://jsr.io/@jund-fauz/google-apps-script-types)
![Last checked](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjund-fauz%2Fgoogle-apps-script-types%2Fmain%2Flast-checked.json&query=%24.date&label=last%20checked)

Schema types of the Google APIs behind Apps Script advanced services, regenerated from Google's discovery documents on the 1st and 15th of every month.

`@types/google-apps-script` is updated by hand, so new API fields can be missing from it for a long time (`FilterView.filterSpecs`, for example). Use this package next to it, for the schemas only.

## Install

```sh
bunx jsr add -D @jund-fauz/google-apps-script-types
```

## Usage

```ts
import type { SheetsV4 } from '@jund-fauz/google-apps-script-types'

const spreadsheet = Sheets!.Spreadsheets.get(id) as SheetsV4.Spreadsheet
const specs = spreadsheet.sheets?.[0]?.filterViews?.[0]?.filterSpecs
```

Each API can also be imported on its own:

```ts
import type { FilterView } from '@jund-fauz/google-apps-script-types/sheets_v4'
```

| Namespace | Entrypoint | API |
|---|---|---|
| `SheetsV4` | `/sheets_v4` | Google Sheets API v4 |
| `DriveV3` | `/drive_v3` | Google Drive API v3 |

## Scope

- Only schemas (request and response objects). Methods such as `Sheets.Spreadsheets.get()` and built-in services such as `SpreadsheetApp` stay in `@types/google-apps-script`.
- Every property is optional, because the discovery documents do not say which ones are always present.
- The types describe the REST API. Apps Script may represent some values differently, such as `byte` fields.

## Versioning

| Change in Google's API | Release |
|---|---|
| Only descriptions | PATCH, automatic |
| New schema, property or enum value | MINOR, automatic |
| Removed or changed type | MINOR while at `0.x`, after a pull request is reviewed |

A MAJOR version is never released automatically.

## Development

```sh
bun install
bun run generate   # download the discovery documents and update src/
bun run typecheck
bun run test
```

To add an API, add its discovery URL to `APIS` in `scripts/update.ts` export it in `src/index.ts`, and add it to `exports` in `jsr.json`.
