import Link from "next/link";

import { GitHubIcon } from "@/components/icons/github-icon";
import { LEGAL_ITEMS, RESOURCE_ITEMS } from "@/config/navigation";
import { LATEST_CHANGELOG_RELEASE } from "@/lib/changelog";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/80 px-6 py-8 text-xs text-muted-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2.5 lg:col-span-2">
            <p className="flex items-center gap-2 text-sm font-extrabold text-foreground">
              <span className="inline-block size-2.5 rounded-full bg-gradient-to-r from-primary to-chart-2" />
              Email Tools
            </p>
            <p className="max-w-md leading-relaxed">
              Open-source, self-hostable developer utilities for validating
              addresses, auditing deliverability, generating team naming
              policies, and inspecting email headers.
            </p>
            <p className="font-medium text-foreground/80">
              MIT License · Open Source ·{" "}
              <a
                href="https://tools.emailsig.website"
                className="underline-offset-4 hover:underline"
              >
                tools.emailsig.website
              </a>{" "}
              ·{" "}
              <Link
                href="/changelog"
                className="font-mono font-semibold text-primary underline-offset-4 hover:underline"
              >
                v{LATEST_CHANGELOG_RELEASE.version}
              </Link>
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-[11px] font-extrabold tracking-wider uppercase text-foreground">
              Resources
            </h2>
            <ul className="space-y-1.5">
              {RESOURCE_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-medium underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/changelog"
                  className="font-medium underline-offset-4 hover:text-foreground hover:underline"
                >
                  Changelog
                </Link>
              </li>
              <li>
                <a
                  href="/llms.txt"
                  className="font-medium underline-offset-4 hover:text-foreground hover:underline"
                >
                  llms.txt
                </a>
              </li>
              <li>
                <a
                  href="https://www.emailsig.website"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium underline-offset-4 hover:text-foreground hover:underline"
                >
                  emailsig.website
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ajbatac/email-tools"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:text-foreground hover:underline"
                >
                  <GitHubIcon className="size-3.5 shrink-0" />
                  Source on GitHub
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-[11px] font-extrabold tracking-wider uppercase text-foreground">
              LEGAL
            </h2>
            <ul className="space-y-1.5">
              {LEGAL_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-medium underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
