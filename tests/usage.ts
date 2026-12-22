// Checked by `bun run typecheck`, never run: the generated types must keep supporting this code.
import type { DriveV3, SheetsV4 } from '../src/index.ts'

export function hiddenValues(id: string): string[] {
  const spreadsheet = Sheets!.Spreadsheets.get(id) as SheetsV4.Spreadsheet
  const view: SheetsV4.FilterView | undefined = spreadsheet.sheets?.[0]?.filterViews?.[0]
  return view?.filterSpecs?.flatMap(spec => spec.filterCriteria?.hiddenValues ?? []) ?? []
}

export function setFilter(id: string): void {
  const request: SheetsV4.BatchUpdateSpreadsheetRequest = {
    requests: [{ setBasicFilter: { filter: { filterSpecs: [{ columnIndex: 0, filterCriteria: { hiddenValues: ['x'] } }] } } }]
  }
  Sheets!.Spreadsheets.batchUpdate(request, id)
}

export const canEdit = (id: string): boolean | undefined =>
  (Drive!.Files.get(id) as DriveV3.File).capabilities?.canEdit

// @ts-expect-error: columnIndex is a number
export const wrong: SheetsV4.FilterSpec = { columnIndex: 'A' }
