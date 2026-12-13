import Link from "next/link";
import {
  ArrowRight,
  AtSign,
  Clock,
  Code2,
  Filter,
  Link2,
  MailCheck,
  ShieldCheck,
  Shuffle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function MainPage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Main</h1>
        <p className="text-sm text-muted-foreground">
          Open-source email utilities workspace. Select a tool from the sidebar
          or launch one below.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ShieldCheck className="size-4" />
                </div>
                <CardTitle>Email Validator</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Verify a single email address in real time without sending a
              message.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Runs RFC syntax &amp; typo detection, DNS &amp; MX lookup,
            open-source disposable provider detection, role-based flagging, and
            non-intrusive SMTP RCPT TO probing with 24-hour caching, rate
            limiting, and optional Cloudflare Turnstile protection.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              Valid / Invalid / Risky / Unknown
            </span>
            <Link
              href="/email-validator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MailCheck className="size-4" />
                </div>
                <CardTitle>Spam Checker</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Score real test emails on a 0–10 deliverability scorecard.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Generates a unique seed address, catches inbound mail, audits SPF,
            DKIM, DMARC, and PTR, queries public DNSBLs, checks content/link
            hygiene, and saves shareable reports for 7 days.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              0–10 Scorecard · 7d Reports
            </span>
            <Link
              href="/spam-checker"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <AtSign className="size-4" />
                </div>
                <CardTitle>Name Generator</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Pick clean business email conventions and check domain
              availability.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Groups suggestions into Personal Executive, Departmental/Alias, and
            Short/Creative formats, queries live DNS &amp; RDAP availability,
            and exports team naming policies in Markdown or CSV.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              DNS/RDAP · Markdown/CSV
            </span>
            <Link
              href="/email-generator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Clock className="size-4" />
                </div>
                <CardTitle>Temp Mail</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Instant 30-minute burner inbox with automatic privacy purge.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Allocates a random alias on load, polls for mail every 5s, strips
            tracking pixels and scripts in a sandboxed viewer, and highlights
            OTP codes for 1-click copy.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              30m Auto-Purge · OTP Extractor
            </span>
            <Link
              href="/temp-mail"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Shuffle className="size-4" />
                </div>
                <CardTitle>Email Permutator</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Generate 30+ corporate B2B email combinations and verify them.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Accepts first name, optional middle initial, last name, and up to 3
            company domains; exports newline lists or CSV; and sends patterns
            directly to Email Validator.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              30+ Patterns · 3 Domains
            </span>
            <Link
              href="/email-permutator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Link2 className="size-4" />
                </div>
                <CardTitle>Mailto Generator</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Generate percent-encoded mailto URIs, HTML tags, and CSS buttons.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Safely encodes To, CC, BCC, Subject, and multi-line Body (%20,
            %0D%0A), lets you test in your mail client, and builds inline-CSS
            button snippets.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              RFC 6068 · Inline CSS
            </span>
            <Link
              href="/mailto-generator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Filter className="size-4" />
                </div>
                <CardTitle>Email Extractor</CardTitle>
              </div>
              <Badge variant="secondary">Available</Badge>
            </div>
            <CardDescription>
              Harvest and clean emails from messy text, HTML, CSVs, or logs.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Runs 100% locally via FileReader, deduplicates, sorts, excludes role
            inboxes, filters domains, and exports comma/semicolon/newline/CSV
            with top-domain stats.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              Client-Side · Top Domains
            </span>
            <Link
              href="/email-extractor"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
                <Code2 className="size-4" />
              </div>
              <CardTitle>Extensible Architecture</CardTitle>
            </div>
            <CardDescription>
              Self-hostable Next.js workspace with modular tool routes and API
              handlers.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Add new utilities by creating a route under{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              src/app/
            </code>{" "}
            and registering it in{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              src/config/navigation.ts
            </code>
            . Press{" "}
            <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              ⌘B
            </kbd>{" "}
            to toggle the sidebar.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">MIT Licensed</span>
            <a
              href="https://github.com/ajbatac/email-tools"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              View on GitHub
              <ArrowRight className="size-3.5" />
            </a>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
