export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/80 px-6 py-5 text-xs text-muted-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <span className="inline-block size-2.5 rounded-full bg-gradient-to-r from-[#10B981] to-[#7C3AED]" />
          Email Tools · Built for emailsig.website
        </p>
        <p className="flex flex-wrap items-center gap-3">
          <span>MIT License</span>
          <span aria-hidden="true">·</span>
          <a
            href="https://www.emailsig.website"
            target="_blank"
            rel="noreferrer"
            className="font-medium underline-offset-4 hover:text-foreground hover:underline"
          >
            emailsig.website
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/ajbatac/email-tools"
            target="_blank"
            rel="noreferrer"
            className="font-medium underline-offset-4 hover:text-foreground hover:underline"
          >
            Source on GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
