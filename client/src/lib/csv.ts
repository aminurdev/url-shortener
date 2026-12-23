import { downloadBlob } from "./download";

type Cell = string | number | null | undefined;

function toCell(value: Cell): string {
  let text = String(value ?? "");
  // Spreadsheets run cells starting with these characters as formulas
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function downloadCsv(fileName: string, rows: Cell[][]) {
  const csv = rows.map((row) => row.map(toCell).join(",")).join("\r\n");
  // The BOM makes Excel read the file as UTF-8
  downloadBlob(fileName, new Blob(["\ufeff", csv], { type: "text/csv" }));
}
