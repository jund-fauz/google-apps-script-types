/**
 * Schema types of the Google APIs behind Apps Script advanced services.
 *
 * ```ts
 * import type { SheetsV4 } from '@jund-fauz/google-apps-script-types'
 *
 * const view: SheetsV4.FilterView = { filterSpecs: [{ columnIndex: 0 }] }
 * ```
 *
 * @module
 */

/** Schemas of the Google Drive API v3. */
export type * as DriveV3 from './drive_v3.ts'
/** Schemas of the Google Sheets API v4. */
export type * as SheetsV4 from './sheets_v4.ts'
