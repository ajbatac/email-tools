export function SiteFooter() {
  return (
    <footer className="border-t bg-background px-6 py-4 text-xs text-muted-foreground">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium text-foreground/80">Email Tools</p>
        <p className="flex items-center gap-2">
          <span>MIT License</span>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/ajbatac/email-tools"
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            Source on GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
