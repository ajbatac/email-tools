"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { FileSpreadsheet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prepareBatch, MAX_BATCH_SIZE } from "@/lib/email-validator/batch";
import {
  columnName,
  previewColumn,
  suggestColumn,
} from "@/lib/email-validator/import-preview";
import type { Sheet } from "@/lib/email-validator/spreadsheet";

interface ImportProps {
  existing: string[];
  onAdd: (emails: string[]) => void;
}

export function ValidatorImport({
  existing,
  onAdd,
  disabled,
}: ImportProps & { disabled: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        disabled={disabled}
        render={<Button type="button" variant="outline" />}
        className="min-h-11 rounded-xl"
      >
        <FileSpreadsheet aria-hidden="true" />
        Import file
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border bg-popover text-popover-foreground shadow-2xl outline-none">
          <div className="flex items-start justify-between gap-2 border-b p-4 sm:p-5">
            <div className="space-y-1">
              <Dialog.Title className="text-xl font-bold">
                Import email addresses
              </Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">
                Your file stays in this browser. Review one column, then add it
                to Bulk. Only Verify All sends addresses to the server.
              </Dialog.Description>
            </div>
            <Dialog.Close
              render={<Button type="button" variant="ghost" size="icon" />}
              className="size-11"
              aria-label="Close import"
            >
              <X />
            </Dialog.Close>
          </div>
          {open && (
            <ImportPreview
              existing={existing}
              onAdd={(emails) => {
                onAdd(emails);
                setOpen(false);
              }}
            />
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const PREVIEW_SIZE = MAX_BATCH_SIZE;

const fieldClass =
  "mt-1 block h-11 w-full min-w-0 rounded-xl border bg-background px-3 text-sm font-normal text-foreground focus-visible:ring-2 focus-visible:ring-ring";

function ImportPreview({ existing, onAdd }: ImportProps) {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [column, setColumn] = useState(0);
  const [header, setHeader] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sheet = sheets[sheetIndex];
  function selectSheet(data: Sheet[], index: number) {
    const suggested = suggestColumn(data[index]);
    setSheetIndex(index);
    setColumn(suggested.column);
    setHeader(suggested.header);
  }
  async function read(file: File, input: HTMLInputElement) {
    setLoading(true);
    setError("");
    setSheets([]);
    try {
      const { readSpreadsheet } =
        await import("@/lib/email-validator/spreadsheet").catch(() => {
          throw new Error(
            "Couldn’t load the importer. Check your connection and choose the file again.",
          );
        });
      const data = await readSpreadsheet(file);
      setSheets(data);
      selectSheet(data, 0);
    } catch (err) {
      input.value = "";
      setError(
        err instanceof Error
          ? err.message
          : "Unable to read this file. Try a CSV instead.",
      );
    } finally {
      setLoading(false);
    }
  }
  const width =
    sheet?.rows.reduce((max, row) => Math.max(max, row.length), 0) ?? 0;
  const { emails, skipped } = sheet
    ? previewColumn(sheet, column, header)
    : { emails: [], skipped: 0 };
  const combined = prepareBatch([...existing, ...emails]);
  const additions = combined.emails.slice(existing.length);
  return (
    <>
      <div className="space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-5">
        <label className="block text-sm font-semibold">
          CSV, TSV or Excel (.xlsx) · Up to 5 MB
          <input
            className="mt-2 block w-full min-w-0 rounded-xl border p-1 text-sm font-normal file:mr-2 file:rounded-lg file:bg-muted file:px-3 file:py-2 file:font-medium focus-visible:ring-2 focus-visible:ring-ring"
            type="file"
            accept=".csv,.tsv,.xlsx"
            disabled={loading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void read(file, event.currentTarget);
            }}
          />
        </label>
        {loading && (
          <p role="status" className="text-sm">
            Reading file locally...
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {sheet && (
          <>
            {sheets.length > 1 && (
              <label className="block text-sm font-semibold">
                Worksheet
                <select
                  className={fieldClass}
                  value={sheetIndex}
                  onChange={(e) => selectSheet(sheets, Number(e.target.value))}
                >
                  {sheets.map((item, i) => (
                    <option key={i} value={i}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm font-semibold">
              Email column
              <select
                className={fieldClass}
                value={column}
                onChange={(e) => setColumn(Number(e.target.value))}
              >
                {Array.from({ length: width }, (_, i) => (
                  <option key={i} value={i}>
                    Column {columnName(i)}
                    {sheet.rows[0][i]
                      ? " · " + sheet.rows[0][i].slice(0, 60)
                      : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={header}
                onChange={(event) => setHeader(event.target.checked)}
              />
              First row contains headers
            </label>
            <div className="space-y-2 rounded-xl border bg-muted/40 p-3 text-sm">
              <p role="status" className="font-semibold">
                {additions.length} new · {combined.duplicates} duplicate
                {combined.duplicates === 1 ? "" : "s"} · {skipped} skipped
              </p>
              {additions.length > 0 ? (
                <ul
                  aria-label="Address preview"
                  className="max-h-36 divide-y overflow-auto font-mono text-xs"
                >
                  {additions.slice(0, PREVIEW_SIZE).map((email) => (
                    <li className="break-all py-1.5" key={email}>
                      {email}
                    </li>
                  ))}
                  {additions.length > PREVIEW_SIZE && (
                    <li className="py-1.5 text-muted-foreground">
                      Plus {additions.length - PREVIEW_SIZE} more in your draft
                    </li>
                  )}
                </ul>
              ) : (
                <p>
                  {emails.length
                    ? "These addresses are already in your list."
                    : "No addresses found. Try a different column or check the header setting."}
                </p>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Use one address per cell. Blank cells, formulas and other text are
              ignored. Your existing list will be kept.
            </p>
            {combined.limitError && (
              <p className="text-sm font-medium text-destructive">
                After import, your draft will have {combined.emails.length}{" "}
                unique entries. {combined.limitError}
              </p>
            )}
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t px-4 py-3">
        <Dialog.Close
          render={<Button type="button" variant="ghost" />}
          className="h-11"
        >
          Cancel
        </Dialog.Close>
        <Button
          type="button"
          className="h-11"
          disabled={!additions.length || loading}
          onClick={() => onAdd(additions)}
        >
          {additions.length ? `Add ${additions.length} to Bulk` : "Add to Bulk"}
        </Button>
      </div>
    </>
  );
}
