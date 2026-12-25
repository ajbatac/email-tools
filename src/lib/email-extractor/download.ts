import { downloadCsv } from "../download-csv";
import { formatExtractedEmails } from "./extractor";

export function downloadEmails(emails: string[], filename: string) {
  if (!emails.length) return;
  downloadCsv(formatExtractedEmails(emails, "csv"), filename);
}
