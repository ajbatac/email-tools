"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Link2,
  Palette,
  RotateCcw,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ToolHero } from "@/components/tool-hero";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildMailtoAnchorHtml,
  buildMailtoStyledButtonHtml,
  buildMailtoUri,
} from "@/lib/mailto/builder";
import {
  type ButtonStyleConfig,
  DEFAULT_BUTTON_STYLE,
} from "@/lib/mailto/types";

const MAX_RECOMMENDED_URI_LENGTH = 2000;

export function MailtoGeneratorTool() {
  const [to, setTo] = useState("hello@company.com");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState("Partnership & Pricing Question");
  const [body, setBody] = useState(
    "Hi team,\n\nWe'd love to learn more about your Q1+ plans & enterprise pricing.\n\nThanks!",
  );
  const [linkText, setLinkText] = useState("Contact Us");
  const [buttonStyle, setButtonStyle] =
    useState<ButtonStyleConfig>(DEFAULT_BUTTON_STYLE);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const mailtoUri = useMemo(
    () => buildMailtoUri({ to, cc, bcc, subject, body }),
    [to, cc, bcc, subject, body],
  );

  const anchorHtml = useMemo(
    () => buildMailtoAnchorHtml(mailtoUri, linkText),
    [mailtoUri, linkText],
  );

  const styledButtonHtml = useMemo(
    () => buildMailtoStyledButtonHtml(mailtoUri, linkText, buttonStyle),
    [mailtoUri, linkText, buttonStyle],
  );

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleResetStyle() {
    setButtonStyle(DEFAULT_BUTTON_STYLE);
  }

  const exceedsUriLimit = mailtoUri.length > MAX_RECOMMENDED_URI_LENGTH;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        toolPath="/mailto-generator"
        title="Mailto Link Generator"
        description="Build properly percent-encoded mailto: URIs, HTML links, and inline-CSS buttons without manual URL-encoding bugs."
        icon={Link2}
        gradientClass="bg-gradient-to-br from-[#F59E0B] to-[#EF4444] text-white"
        badgeText="Inline CSS"
      />

      <div className="grid grid-cols-1 gap-4 @3xl/content:grid-cols-2 @3xl/content:gap-6">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Email Parameters</CardTitle>
            <CardDescription>
              Spaces encode as <code className="font-mono">%20</code>, line
              breaks as <code className="font-mono">%0D%0A</code>, and{" "}
              <code className="font-mono">&amp; ? +</code> are safely escaped.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="mailto-to"
                className="text-xs font-medium text-foreground"
              >
                To (comma-separated for multiple)
              </label>
              <Input
                id="mailto-to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="hello@company.com"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="mailto-cc"
                  className="text-xs font-medium text-foreground"
                >
                  CC (optional)
                </label>
                <Input
                  id="mailto-cc"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="team@company.com"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="mailto-bcc"
                  className="text-xs font-medium text-foreground"
                >
                  BCC (optional)
                </label>
                <Input
                  id="mailto-bcc"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="crm@company.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mailto-subject"
                className="text-xs font-medium text-foreground"
              >
                Subject
              </label>
              <Input
                id="mailto-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject line"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mailto-body"
                className="text-xs font-medium text-foreground"
              >
                Body (multi-line)
              </label>
              <textarea
                id="mailto-body"
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your pre-filled email body..."
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mailto-label"
                className="text-xs font-medium text-foreground"
              >
                Link / Button Label
              </label>
              <Input
                id="mailto-label"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="Contact Us"
              />
            </div>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Link2 className="size-4 text-muted-foreground" />
                  <CardTitle>Generated Snippets</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={
                      exceedsUriLimit
                        ? "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "font-mono text-[11px]"
                    }
                  >
                    {mailtoUri.length} chars
                  </Badge>
                  <a href={mailtoUri} className={buttonVariants({ size: "sm", className: "min-h-11" })}>
                    <ExternalLink className="size-3.5" />
                    Test Link
                  </a>
                </div>
              </div>
              <CardDescription>
                Copy the raw URI or ready-to-paste HTML anchor tag, or click
                Test Link to open your default mail client.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {exceedsUriLimit && (
                <Alert>
                  <AlertTriangle className="size-4" />
                  <AlertTitle>Long mailto: URI ({mailtoUri.length} chars)</AlertTitle>
                  <AlertDescription>
                    Some desktop mail clients (including older Outlook builds)
                    truncate <code className="font-mono">mailto:</code> links
                    over 2,000 characters.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">Raw mailto: URI</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleCopy(mailtoUri, "uri")}
                  >
                    {copiedKey === "uri" ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copy URI
                      </>
                    )}
                  </Button>
                </div>
                <pre className="max-h-32 overflow-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs break-all whitespace-pre-wrap">
                  {mailtoUri}
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                    <Code2 className="size-3.5" />
                    HTML Anchor Tag
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleCopy(anchorHtml, "anchor")}
                  >
                    {copiedKey === "anchor" ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copy HTML
                      </>
                    )}
                  </Button>
                </div>
                <pre className="max-h-32 overflow-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs break-all whitespace-pre-wrap">
                  {anchorHtml}
                </pre>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette className="size-4 text-muted-foreground" />
                  <CardTitle>Inline CSS Button Builder</CardTitle>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleResetStyle}
                >
                  <RotateCcw className="size-3.5" />
                  Reset
                </Button>
              </div>
              <CardDescription>
                Customize an email-safe inline CSS button alongside your{" "}
                <code className="font-mono">mailto:</code> link.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="btn-bg"
                    className="text-xs font-medium text-foreground"
                  >
                    Background Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="btn-bg"
                      type="color"
                      value={buttonStyle.backgroundColor}
                      onChange={(e) =>
                        setButtonStyle((prev) => ({
                          ...prev,
                          backgroundColor: e.target.value,
                        }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                    <Input
                      aria-label="Background hex color"
                      value={buttonStyle.backgroundColor}
                      onChange={(e) =>
                        setButtonStyle((prev) => ({
                          ...prev,
                          backgroundColor: e.target.value,
                        }))
                      }
                      className="font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="btn-fg"
                    className="text-xs font-medium text-foreground"
                  >
                    Text Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="btn-fg"
                      type="color"
                      value={buttonStyle.textColor}
                      onChange={(e) =>
                        setButtonStyle((prev) => ({
                          ...prev,
                          textColor: e.target.value,
                        }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                    <Input
                      aria-label="Text hex color"
                      value={buttonStyle.textColor}
                      onChange={(e) =>
                        setButtonStyle((prev) => ({
                          ...prev,
                          textColor: e.target.value,
                        }))
                      }
                      className="font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="btn-radius"
                    className="text-xs font-medium text-foreground"
                  >
                    Border Radius ({buttonStyle.borderRadius}px)
                  </label>
                  <Input
                    id="btn-radius"
                    type="number"
                    min={0}
                    max={40}
                    value={buttonStyle.borderRadius}
                    onChange={(e) =>
                      setButtonStyle((prev) => ({
                        ...prev,
                        borderRadius: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-foreground">
                    Font Weight
                  </span>
                  <Select
                    value={buttonStyle.fontWeight}
                    onValueChange={(value) => {
                      if (value === "500" || value === "600" || value === "700") {
                        setButtonStyle((prev) => ({
                          ...prev,
                          fontWeight: value,
                        }));
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {buttonStyle.fontWeight === "500"
                          ? "Medium (500)"
                          : buttonStyle.fontWeight === "700"
                            ? "Bold (700)"
                            : "Semibold (600)"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="500">Medium (500)</SelectItem>
                      <SelectItem value="600">Semibold (600)</SelectItem>
                      <SelectItem value="700">Bold (700)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="btn-px"
                    className="text-xs font-medium text-foreground"
                  >
                    Horizontal Padding (px)
                  </label>
                  <Input
                    id="btn-px"
                    type="number"
                    min={4}
                    max={64}
                    value={buttonStyle.paddingX}
                    onChange={(e) =>
                      setButtonStyle((prev) => ({
                        ...prev,
                        paddingX: Number(e.target.value) || 12,
                      }))
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="btn-py"
                    className="text-xs font-medium text-foreground"
                  >
                    Vertical Padding (px)
                  </label>
                  <Input
                    id="btn-py"
                    type="number"
                    min={4}
                    max={40}
                    value={buttonStyle.paddingY}
                    onChange={(e) =>
                      setButtonStyle((prev) => ({
                        ...prev,
                        paddingY: Number(e.target.value) || 8,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 p-6">
                <a
                  href={mailtoUri}
                  style={{
                    display: "inline-block",
                    backgroundColor: buttonStyle.backgroundColor,
                    color: buttonStyle.textColor,
                    padding: `${buttonStyle.paddingY}px ${buttonStyle.paddingX}px`,
                    borderRadius: `${buttonStyle.borderRadius}px`,
                    fontSize: `${buttonStyle.fontSize}px`,
                    fontWeight: buttonStyle.fontWeight,
                    lineHeight: 1.2,
                    textDecoration: "none",
                  }}
                >
                  {linkText.trim() || "Contact Us"}
                </a>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">
                    Styled Button HTML
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleCopy(styledButtonHtml, "button")}
                  >
                    {copiedKey === "button" ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copy Button HTML
                      </>
                    )}
                  </Button>
                </div>
                <pre className="max-h-32 overflow-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs break-all whitespace-pre-wrap">
                  {styledButtonHtml}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
