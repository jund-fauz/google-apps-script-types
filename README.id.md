# google-apps-script-types

[English](README.md) | Bahasa Indonesia

[![JSR](https://jsr.io/badges/@jund-fauz/google-apps-script-types)](https://jsr.io/@jund-fauz/google-apps-script-types)
![Terakhir dicek](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjund-fauz%2Fgoogle-apps-script-types%2Fmain%2Flast-checked.json&query=%24.date&label=terakhir%20dicek)

Tipe Google API yang dipakai advanced services Apps Script, dibuat ulang dari discovery document Google setiap tanggal 1 dan 15.

`@types/google-apps-script` diperbarui secara manual, jadi field API yang baru bisa lama tidak tersedia di sana (misalnya `FilterView.filterSpecs`). Method-nya juga menerima opsi sebagai `Record<string, any>`. Pakai paket ini sebagai pendampingnya, untuk skema, method, dan opsi advanced services.

## Pemasangan

```sh
bunx jsr add -D @jund-fauz/google-apps-script-types
```

## Pemakaian

```ts
import type { SheetsV4 } from '@jund-fauz/google-apps-script-types'

const spreadsheet = Sheets!.Spreadsheets.get(id) as SheetsV4.Spreadsheet
const specs = spreadsheet.sheets?.[0]?.filterViews?.[0]?.filterSpecs
```

`Service` berisi method-method API beserta opsi masing-masing:

```ts
const drive = Drive as unknown as DriveV3.Service
const { permissions } = drive.Permissions.list(fileId, { fields: 'permissions(emailAddress,role)', pageSize: 100 })
```

Setiap API juga bisa diimpor sendiri:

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

## Cakupan

- Skema (objek request dan response), method advanced service (`Service`), dan parameter opsionalnya (`FilesListOptions`). Variabel global seperti `Drive` dan layanan bawaan seperti `SpreadsheetApp` tetap memakai `@types/google-apps-script`.
- Method mengikuti konvensi Apps Script: resource di urutan pertama, lalu parameter wajib, `mediaData`, dan `optionalArgs`; `delete` bernama `remove`.
- Semua properti opsional, karena discovery document tidak menyebutkan mana yang selalu ada.
- Tipe ini menggambarkan REST API. Apps Script bisa menyajikan sebagian nilai secara berbeda, misalnya field `byte`.

## Versi

| Perubahan di API Google | Rilis |
|---|---|
| Hanya deskripsi | PATCH, otomatis |
| Skema, properti, method, opsi, atau nilai enum baru | MINOR, otomatis |
| Tipe dihapus atau berubah | MINOR selama masih `0.x`, setelah pull request ditinjau |

Versi MAJOR tidak pernah dirilis otomatis.

## Pengembangan

```sh
bun install
bun run generate   # unduh discovery document dan perbarui src/
bun run typecheck
bun run test
```

Untuk menambah API, tambahkan URL discovery-nya ke `APIS` di `scripts/update.ts`, ekspor di `src/index.ts`, lalu tambahkan ke `exports` di `jsr.json`.
