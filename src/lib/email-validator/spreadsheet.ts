import Papa from "papaparse";
import { unzipSync } from "fflate";

export interface Sheet {
  name: string;
  rows: string[][];
}

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_EXPANDED = 16 * 1024 * 1024;
const MAX_ROWS = 10000;
const MAX_COLUMNS = 256;
const MAX_CELLS = 100000;

class ImportLimitError extends Error {}

function tooLarge(): never {
  throw new ImportLimitError(
    "This file is too large to preview. Export a smaller file with just the columns you need.",
  );
}

function csvRows(text: string, tsv: boolean) {
  if (text.includes("\0"))
    throw new Error("Save the file as a UTF-8 CSV or TSV and try again.");
  const rows: string[][] = [];
  let cells = 0;
  Papa.parse<string[]>(text, {
    delimiter: tsv ? "\t" : "",
    delimitersToGuess: [",", ";", "\t"],
    skipEmptyLines: "greedy",
    step({ data, errors }) {
      if (errors.some((error) => error.code !== "UndetectableDelimiter")) {
        throw new Error(
          "Couldn’t read the columns. Check the quotation marks in your file.",
        );
      }
      cells += data.length;
      if (
        cells > MAX_CELLS ||
        rows.length >= MAX_ROWS ||
        data.length > MAX_COLUMNS
      )
        tooLarge();
      rows.push(data.map((value) => value.trim()));
    },
  });
  return rows;
}

// Read only worksheet text. Never evaluate a formula or follow a workbook link.
function excelSheets(bytes: Uint8Array): Sheet[] {
  let expanded = 0;
  const files = unzipSync(bytes, {
    filter({ name, originalSize }) {
      if (
        !/^xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(
          name,
        )
      )
        return false;
      expanded += originalSize;
      if (expanded > MAX_EXPANDED) tooLarge();
      return true;
    },
  });
  function elements(root: Document | Element, tag: string) {
    return Array.from(root.getElementsByTagNameNS("*", tag));
  }
  function xml(path: string) {
    if (!files[path]) throw new Error("Missing worksheet");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(files[path]);
    if (/<!DOCTYPE/i.test(text)) throw new Error("Unsupported XML");
    const doc = new DOMParser().parseFromString(text, "application/xml");
    if (elements(doc, "parsererror").length) throw new Error("Invalid XML");
    return doc;
  }
  const textOf = (node: Element) =>
    elements(node, "t")
      .map((t) => t.textContent)
      .join("")
      .trim();
  const strings = files["xl/sharedStrings.xml"]
    ? elements(xml("xl/sharedStrings.xml"), "si").map(textOf)
    : [];
  const paths = new Map<string, string>();
  for (const rel of elements(
    xml("xl/_rels/workbook.xml.rels"),
    "Relationship",
  )) {
    const target = rel.getAttribute("Target") ?? "";
    if (rel.getAttribute("TargetMode") === "External") continue;
    const path = target.startsWith("/")
      ? target.slice(1)
      : "xl/" + target.replace(/^\.\//, "");
    if (path.startsWith("xl/worksheets/"))
      paths.set(rel.getAttribute("Id") ?? "", path);
  }
  let cells = 0;
  const sheets: Sheet[] = [];
  for (const sheet of elements(xml("xl/workbook.xml"), "sheet")) {
    if (sheet.getAttribute("state")?.toLowerCase().includes("hidden")) continue;
    const id = Array.from(sheet.attributes).find(
      (attr) => attr.localName === "id",
    )?.value;
    const path = id && paths.get(id);
    if (!path) continue;
    const rows: string[][] = [];
    for (const row of elements(xml(path), "row")) {
      const values: string[] = [];
      let hasData = false;
      for (const cell of elements(row, "c")) {
        if (++cells > MAX_CELLS) tooLarge();
        if (elements(cell, "f").length) {
          hasData = true;
          continue;
        }
        const ref = cell.getAttribute("r")?.match(/^([A-Z]+)\d+$/)?.[1];
        if (!ref) throw new Error("Missing cell reference");
        const col =
          [...ref].reduce(
            (n, letter) => n * 26 + letter.charCodeAt(0) - 64,
            0,
          ) - 1;
        if (col >= MAX_COLUMNS) tooLarge();
        const type = cell.getAttribute("t");
        const raw = elements(cell, "v")[0]?.textContent?.trim() ?? "";
        if (raw) hasData = true;
        if (type === "s" && raw) values[col] = strings[Number(raw)] ?? "";
        else if (type === "inlineStr") values[col] = textOf(cell);
        else if (type === "str") values[col] = raw;
      }
      if (hasData || values.some(Boolean)) rows.push(values);
      if (rows.length > MAX_ROWS) tooLarge();
    }
    if (rows.some((row) => row.some(Boolean)))
      sheets.push({ name: sheet.getAttribute("name") || "Sheet", rows });
  }
  return sheets;
}

export async function readSpreadsheet(file: File): Promise<Sheet[]> {
  if (file.size > MAX_BYTES) throw new Error("Choose a file up to 5 MB.");
  if (!file.size) throw new Error("This file is empty.");
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!extension || !["csv", "tsv", "xlsx"].includes(extension)) {
    throw new Error(
      "Choose a CSV, TSV or Excel (.xlsx) file. Export older spreadsheets as CSV first.",
    );
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  let sheets: Sheet[];
  if (extension === "xlsx") {
    try {
      sheets = excelSheets(bytes);
    } catch (error) {
      if (error instanceof ImportLimitError) throw error;
      throw new Error(
        "Couldn’t read this workbook. Save an unencrypted .xlsx copy or export as CSV.",
      );
    }
  } else {
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      throw new Error("Save the file as UTF-8 and try again.");
    }
    const rows = csvRows(text, extension === "tsv");
    sheets = rows.length ? [{ name: file.name, rows }] : [];
  }
  if (!sheets.length)
    throw new Error(
      "No readable text found. Choose a file with email addresses in a visible sheet.",
    );
  return sheets;
}
