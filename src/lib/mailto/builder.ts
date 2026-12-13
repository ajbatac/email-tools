import type { ButtonStyleConfig, MailtoInput } from "./types";

export function encodeMailtoParam(value: string): string {
  const crlfNormalized = value.replace(/\r\n|\r|\n/g, "\r\n");
  return encodeURIComponent(crlfNormalized).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function formatMailtoRecipients(raw: string): string {
  return raw
    .split(/[,;\n]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((addr) =>
      addr.replace(/[\s<>"]/g, "").replace(/[?&=#]/g, (c) => encodeURIComponent(c)),
    )
    .join(",");
}

export function buildMailtoUri(input: Omit<MailtoInput, "linkText">): string {
  const to = formatMailtoRecipients(input.to);
  const cc = formatMailtoRecipients(input.cc);
  const bcc = formatMailtoRecipients(input.bcc);

  const params: string[] = [];
  if (cc) params.push(`cc=${cc}`);
  if (bcc) params.push(`bcc=${bcc}`);
  if (input.subject) params.push(`subject=${encodeMailtoParam(input.subject)}`);
  if (input.body) params.push(`body=${encodeMailtoParam(input.body)}`);

  const base = `mailto:${to}`;
  return params.length > 0 ? `${base}?${params.join("&")}` : base;
}

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function sanitizeHexColor(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)
    ? trimmed
    : fallback;
}

export function buildMailtoAnchorHtml(uri: string, linkText: string): string {
  const label = escapeHtmlText(linkText.trim() || "Contact Us");
  return `<a href="${escapeHtmlAttribute(uri)}">${label}</a>`;
}

export function buildButtonInlineCss(style: ButtonStyleConfig): string {
  const bg = sanitizeHexColor(style.backgroundColor, "#111827");
  const fg = sanitizeHexColor(style.textColor, "#ffffff");
  const radius = Math.max(0, Math.min(40, Math.round(style.borderRadius)));
  const px = Math.max(4, Math.min(64, Math.round(style.paddingX)));
  const py = Math.max(4, Math.min(40, Math.round(style.paddingY)));
  const fontSize = Math.max(11, Math.min(28, Math.round(style.fontSize)));
  const fontWeight = ["500", "600", "700"].includes(style.fontWeight)
    ? style.fontWeight
    : "600";

  return [
    "display:inline-block",
    `background-color:${bg}`,
    `color:${fg}`,
    `padding:${py}px ${px}px`,
    `border-radius:${radius}px`,
    `font-size:${fontSize}px`,
    `font-weight:${fontWeight}`,
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
    "line-height:1.2",
    "text-decoration:none",
  ].join(";");
}

export function buildMailtoStyledButtonHtml(
  uri: string,
  linkText: string,
  style: ButtonStyleConfig,
): string {
  const label = escapeHtmlText(linkText.trim() || "Contact Us");
  const inlineStyle = buildButtonInlineCss(style);
  return `<a href="${escapeHtmlAttribute(uri)}" style="${inlineStyle}">${label}</a>`;
}
