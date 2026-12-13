import {
  checkDisposableDomain,
  checkRoleBasedLocalPart,
} from "./disposable-and-role";
import { lookupDomainAndMx } from "./dns";
import { pingSmtpMailbox } from "./smtp";
import { checkEmailSyntax } from "./syntax";
import type { EmailValidationResult, VerificationStatus } from "./types";

function skippedChecksSummary(
  syntaxReason: string,
): EmailValidationResult["checks"] {
  return {
    syntax: {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: syntaxReason,
      suggestion: null,
    },
    dns: {
      checked: false,
      domainExists: false,
      hasMx: false,
      mxRecords: [],
      reason: "Skipped because email syntax is invalid.",
    },
    disposable: {
      checked: false,
      isDisposable: false,
      matchedDomain: null,
      reason: "Skipped because email syntax is invalid.",
    },
    roleBased: {
      checked: false,
      isRoleBased: false,
      matchedRole: null,
      reason: "Skipped because email syntax is invalid.",
    },
    smtp: {
      state: "skipped",
      mxHost: null,
      code: null,
      response: null,
      catchAll: null,
      reason: "Skipped because email syntax is invalid.",
    },
  };
}

export async function verifyEmailAddress(
  rawEmail: string,
): Promise<EmailValidationResult> {
  const checkedAt = new Date().toISOString();
  const syntax = checkEmailSyntax(rawEmail);

  if (
    !syntax.valid ||
    !syntax.normalizedEmail ||
    !syntax.localPart ||
    !syntax.domain
  ) {
    return {
      email: rawEmail.trim(),
      status: "invalid",
      summary: syntax.reason,
      suggestion: syntax.suggestion,
      cached: false,
      checkedAt,
      checks: {
        ...skippedChecksSummary(syntax.reason),
        syntax,
      },
    };
  }

  const email = syntax.normalizedEmail;
  const disposable = checkDisposableDomain(syntax.domain);
  const roleBased = checkRoleBasedLocalPart(syntax.localPart);
  const dns = await lookupDomainAndMx(syntax.domain);

  if (!dns.domainExists || !dns.hasMx) {
    const suggestionNote = syntax.suggestion
      ? ` Did you mean ${syntax.suggestion}?`
      : "";
    return {
      email,
      status: "invalid",
      summary: `${dns.reason}${suggestionNote}`,
      suggestion: syntax.suggestion,
      cached: false,
      checkedAt,
      checks: {
        syntax,
        dns,
        disposable,
        roleBased,
        smtp: {
          state: "skipped",
          mxHost: null,
          code: null,
          response: null,
          catchAll: null,
          reason: "Skipped because no active MX servers were found.",
        },
      },
    };
  }

  if (disposable.isDisposable) {
    return {
      email,
      status: "invalid",
      summary: `${disposable.reason} Temporary inboxes are rejected to prevent abuse and bounces.`,
      suggestion: syntax.suggestion,
      cached: false,
      checkedAt,
      checks: {
        syntax,
        dns,
        disposable,
        roleBased,
        smtp: {
          state: "skipped",
          mxHost: null,
          code: null,
          response: null,
          catchAll: null,
          reason: "Skipped because the domain is a known disposable provider.",
        },
      },
    };
  }

  const smtp = await pingSmtpMailbox(email, syntax.domain, dns.mxRecords);

  let status: VerificationStatus;
  let summary: string;

  if (smtp.state === "rejected") {
    status = "invalid";
    summary = `${smtp.reason}${syntax.suggestion ? ` Did you mean ${syntax.suggestion}?` : ""}`;
  } else if (smtp.state === "catch_all" || roleBased.isRoleBased || syntax.suggestion) {
    status = "risky";
    const riskReasons: string[] = [];
    if (smtp.state === "catch_all") {
      riskReasons.push(
        "the domain uses a Catch-All configuration that accepts any recipient address",
      );
    }
    if (roleBased.isRoleBased) {
      riskReasons.push(
        `the local part '${roleBased.matchedRole}@' is a shared role-based address`,
      );
    }
    if (syntax.suggestion) {
      riskReasons.push(
        `the domain looks like a possible typo (did you mean ${syntax.suggestion}?)`,
      );
    }
    summary = `This address can receive mail, but is flagged as Risky because ${riskReasons.join(" and ")}.`;
  } else if (smtp.state === "accepted") {
    status = "valid";
    summary =
      "Email syntax is valid, active MX records exist, the domain is not disposable or role-based, and the SMTP server confirmed the mailbox.";
  } else {
    status = "unknown";
    summary = `Syntax and active MX records passed (${dns.mxRecords[0].exchange}), but mailbox existence could not be confirmed: ${smtp.reason}`;
  }

  return {
    email,
    status,
    summary,
    suggestion: syntax.suggestion,
    cached: false,
    checkedAt,
    checks: {
      syntax,
      dns,
      disposable,
      roleBased,
      smtp,
    },
  };
}
