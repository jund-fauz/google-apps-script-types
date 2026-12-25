# google-apps-script-types

English | [Bahasa Indonesia](https://github.com/jund-fauz/google-apps-script-types/blob/main/README.id.md)

[![JSR](https://jsr.io/badges/@jund-fauz/google-apps-script-types)](https://jsr.io/@jund-fauz/google-apps-script-types)
![Last checked](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjund-fauz%2Fgoogle-apps-script-types%2Fmain%2Flast-checked.json&query=%24.date&label=last%20checked)

Types of the Google APIs behind Apps Script advanced services, regenerated from Google's discovery documents on the 1st and 15th of every month.

`@types/google-apps-script` is updated by hand, so new API fields can be missing from it for a long time (`FilterView.filterSpecs`, for example). Its methods also take their options as `Record<string, any>`. Use this package next to it, for the schemas, methods and options of advanced services.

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

`Service` has the methods, with the options of each one:

```ts
const drive = Drive as unknown as DriveV3.Service
const { permissions } = drive.Permissions.list(fileId, { fields: 'permissions(emailAddress,role)', pageSize: 100 })
```

Each API can also be imported on its own:

```ts
import type { FilterView } from '@jund-fauz/google-apps-script-types/sheets_v4'
```

| Namespace | Entrypoint | API |
|---|---|---|
| `AdminDirectoryV1` | `/admin_directory_v1` | Admin SDK Directory API v1 |
| `AdminReportsV1` | `/admin_reports_v1` | Admin SDK Reports API v1 |
| `BigQueryV2` | `/bigquery_v2` | BigQuery API v2 |
| `CalendarV3` | `/calendar_v3` | Google Calendar API v3 |
| `ClassroomV1` | `/classroom_v1` | Google Classroom API v1 |
| `DocsV1` | `/docs_v1` | Google Docs API v1 |
| `DriveV2` | `/drive_v2` | Google Drive API v2 |
| `DriveV3` | `/drive_v3` | Google Drive API v3 |
| `GmailV1` | `/gmail_v1` | Gmail API v1 |
| `LicensingV1` | `/licensing_v1` | Enterprise License Manager API v1 |
| `PeopleV1` | `/people_v1` | People API v1 |
| `ResellerV1` | `/reseller_v1` | Google Workspace Reseller API v1 |
| `SheetsV4` | `/sheets_v4` | Google Sheets API v4 |
| `SlidesV1` | `/slides_v1` | Google Slides API v1 |
| `TagManagerV2` | `/tagmanager_v2` | Tag Manager API v2 |
| `TasksV1` | `/tasks_v1` | Google Tasks API v1 |
| `YouTubeV3` | `/youtube_v3` | YouTube Data API v3 |
| `YouTubeAnalyticsV2` | `/youtubeanalytics_v2` | YouTube Analytics API v2 |
| `YouTubePartnerV1` | `/youtubepartner_v1` | YouTube Content ID API v1 |

## Scope

- Schemas (request and response objects), the methods of the advanced service (`Service`) and their optional parameters (`FilesListOptions`). Global variables such as `Drive`, and built-in services such as `SpreadsheetApp`, stay in `@types/google-apps-script`.
- Methods follow the conventions of Apps Script: the resource comes first, then the required parameters, `mediaData` and `optionalArgs`, and `delete` is called `remove`.
- Every property is optional, because the discovery documents do not say which ones are always present.
- The types describe the REST API. Apps Script may represent some values differently, such as `byte` fields.

## Versioning

| Change in Google's API | Release |
|---|---|
| Only descriptions | PATCH, automatic |
| New schema, property, method, option or enum value | MINOR, automatic |
| Removed or changed type | MINOR while at `0.x`, after a pull request is reviewed |

A MAJOR version is never released automatically.

## Development

```sh
bun install
bun run generate   # download the discovery documents and update src/
bun run typecheck
bun run test
```

To add an API, add its discovery URL to `APIS` in `scripts/update.ts`, export it in `src/index.ts`, and add it to `exports` in `jsr.json`.
