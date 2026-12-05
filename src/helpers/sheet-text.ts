import { utils, type WorkSheet } from "xlsx";

// CSV keeps numbers, dates and empty cells in their columns. The old reader
// kept only text cells, so every number in a sheet was lost.
export function sheetToText(worksheet: WorkSheet): string {
  return utils.sheet_to_csv(worksheet, { blankrows: false });
}
