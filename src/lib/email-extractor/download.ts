import { formatExtractedEmails } from "./extractor";

export function downloadEmails(emails: string[], filename: string) {
  if (!emails.length) return;
  const csv = formatExtractedEmails(emails, "csv");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
