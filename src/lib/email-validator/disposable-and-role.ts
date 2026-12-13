import { createRequire } from "node:module";

import type { DisposableCheckResult, RoleBasedCheckResult } from "./types";

const require = createRequire(import.meta.url);
const disposableDomains = require("disposable-email-domains") as string[];

const DISPOSABLE_DOMAIN_SET = new Set<string>(
  disposableDomains.map((d) => d.toLowerCase()),
);

const ROLE_BASED_LOCAL_PARTS = new Set<string>([
  "abuse",
  "account",
  "accounting",
  "accounts",
  "admin",
  "administration",
  "administrator",
  "billing",
  "bookings",
  "careers",
  "compliance",
  "contact",
  "customer-service",
  "customerservice",
  "devnull",
  "devops",
  "enquiries",
  "feedback",
  "finance",
  "hello",
  "help",
  "helpdesk",
  "hostmaster",
  "hr",
  "info",
  "inquiries",
  "inquiry",
  "it",
  "jobs",
  "legal",
  "mail",
  "marketing",
  "media",
  "news",
  "newsletter",
  "no-reply",
  "noc",
  "noreply",
  "office",
  "ops",
  "orders",
  "postmaster",
  "press",
  "privacy",
  "recruiting",
  "sales",
  "security",
  "service",
  "support",
  "sysadmin",
  "team",
  "webmaster",
]);

export function checkDisposableDomain(domain: string): DisposableCheckResult {
  const normalized = domain.toLowerCase();
  const labels = normalized.split(".");

  for (let i = 0; i <= labels.length - 2; i++) {
    const candidate = labels.slice(i).join(".");
    if (DISPOSABLE_DOMAIN_SET.has(candidate)) {
      return {
        checked: true,
        isDisposable: true,
        matchedDomain: candidate,
        reason: `'${candidate}' is on the open-source disposable/temporary email provider blocklist.`,
      };
    }
  }

  return {
    checked: true,
    isDisposable: false,
    matchedDomain: null,
    reason: "Domain is not on the disposable email provider blocklist.",
  };
}

export function checkRoleBasedLocalPart(localPart: string): RoleBasedCheckResult {
  const baseLocalPart = localPart.split("+")[0].toLowerCase();

  if (ROLE_BASED_LOCAL_PARTS.has(baseLocalPart)) {
    return {
      checked: true,
      isRoleBased: true,
      matchedRole: baseLocalPart,
      reason: `'${baseLocalPart}@' is a shared role-based inbox rather than an individual person's address.`,
    };
  }

  return {
    checked: true,
    isRoleBased: false,
    matchedRole: null,
    reason: "Address does not match common role-based prefixes.",
  };
}
