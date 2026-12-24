import type { Sheet } from "./spreadsheet";

// Keep the whole address for Validator, including potential domain typos.
// Only accept a single address per cell so other fields never enter the draft.
function isAddress(value: string) {
  return (
    value.length <= 254 &&
    /^(?![=])[^\s@,;<>:"()]+@[^\s@,;<>:"()/]+$/.test(value)
  );
}

export function suggestColumn({ rows }: Sheet) {
  const counts: number[] = [];
  const names: number[] = [];
  rows[0].forEach((name, index) => {
    if (
      !name.includes("@") &&
      /\be[ -]?mail\b/i.test(name.replaceAll("_", " "))
    )
      names.push(index);
  });
  for (const row of rows) {
    row.forEach((value, index) => {
      if (isAddress(value)) counts[index] = (counts[index] ?? 0) + 1;
    });
  }
  const populated = counts.reduce(
    (best, count, i) => (count > (counts[best] ?? 0) ? i : best),
    0,
  );
  const column =
    names.find((index) => counts[index]) ??
    (counts[populated] ? populated : (names[0] ?? 0));
  const first = rows[0][column];
  const header = Boolean(
    first && !first.includes("@") && (names.includes(column) || counts[column]),
  );
  return { column, header };
}

export function previewColumn(
  { rows }: Sheet,
  column: number,
  header: boolean,
) {
  const emails: string[] = [];
  let skipped = 0;
  for (let i = header ? 1 : 0; i < rows.length; i++) {
    const value = rows[i][column];
    if (value && isAddress(value)) emails.push(value);
    else skipped++;
  }
  return { emails, skipped };
}

export function columnName(index: number): string {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  }
  return name;
}
