import Papa from "papaparse";
import type { EmailValidationResult } from "./types";

type ReportRow = Pick<
  EmailValidationResult,
  "email" | "status" | "summary" | "suggestion" | "checkedAt"
>;

export function formatValidationReport(results: readonly ReportRow[]): string {
  return Papa.unparse(
    {
      fields: ["email", "verdict", "reason", "suggestion", "checked_at_utc"],
      data: results.map(({ email, status, summary, suggestion, checkedAt }) => [
        email,
        status,
        summary,
        suggestion ?? "",
        checkedAt,
      ]),
    },
    // Treat untrusted fields as text even when a formula follows whitespace.
    { escapeFormulae: /^\s*[=+@-]|^[\t\r\n]/ },
  );
}
