import type {
  SanitizationStats,
  TempAttachmentInfo,
} from "./types";

const DANGEROUS_EXTENSIONS = new Set([
  "exe",
  "bat",
  "cmd",
  "com",
  "scr",
  "pif",
  "vbs",
  "vbe",
  "js",
  "jse",
  "wsf",
  "wsh",
  "ps1",
  "msi",
  "msp",
  "hta",
  "cpl",
  "jar",
  "html",
  "htm",
  "svg",
  "iso",
  "dmg",
  "pkg",
]);

const DANGEROUS_MIME_TYPES = new Set([
  "application/x-msdownload",
  "application/x-dosexec",
  "application/x-executable",
  "application/javascript",
  "text/javascript",
  "application/x-sh",
  "text/html",
  "image/svg+xml",
]);

const TRACKING_URL_PATTERNS = [
  /\/(?:open|track|pixel|beacon)(?:[/?#.]|$)/i,
  /1x1/i,
  /spacer\.gif/i,
  /\/wf\/open/i,
  /list-manage\.com\/track/i,
  /sendgrid\.net\/wf\/open/i,
  /mailgun\.org\/o\//i,
];

function stripTagsWithContent(
  html: string,
  tagName: string,
): { html: string; count: number } {
  const regex = new RegExp(
    `<${tagName}\\b[^>]*>[\\s\\S]*?<\\/${tagName}>`,
    "gi",
  );
  let count = 0;
  const cleaned = html.replace(regex, () => {
    count += 1;
    return "";
  });
  return { html: cleaned, count };
}

function stripVoidOrSelfClosingTag(
  html: string,
  tagName: string,
): { html: string; count: number } {
  const regex = new RegExp(`<${tagName}\\b[^>]*\\/?>`, "gi");
  let count = 0;
  const cleaned = html.replace(regex, () => {
    count += 1;
    return "";
  });
  return { html: cleaned, count };
}

export function sanitizeEmailHtml(rawHtml: string): {
  safeHtml: string;
  stats: Omit<SanitizationStats, "blockedAttachments">;
} {
  let html = rawHtml;
  let strippedScripts = 0;
  let strippedTrackers = 0;
  let blockedExternalImages = 0;
  let strippedDangerousAttrs = 0;

  // 1. Strip dangerous active/embedded tags and their contents
  for (const tag of [
    "script",
    "iframe",
    "object",
    "embed",
    "applet",
    "svg",
    "form",
    "noscript",
  ]) {
    const res = stripTagsWithContent(html, tag);
    html = res.html;
    strippedScripts += res.count;
  }

  for (const voidTag of ["meta", "base", "link", "input", "button", "frame"]) {
    const res = stripVoidOrSelfClosingTag(html, voidTag);
    html = res.html;
    strippedScripts += res.count;
  }

  // 2. Sanitize <style> blocks to strip external @import / url(...) tracking beacons
  html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css: string) => {
    const cleanedCss = css
      .replace(/@import[^;]+;?/gi, () => {
        strippedTrackers += 1;
        return "";
      })
      .replace(/url\(\s*['"]?https?:\/\/[^)]+\)/gi, () => {
        strippedTrackers += 1;
        return "none";
      })
      .replace(/expression\([^)]*\)/gi, () => {
        strippedDangerousAttrs += 1;
        return "";
      });
    return `<style>${cleanedCss}</style>`;
  });

  // 3. Strip inline event handlers (onload=, onclick=, onerror=, etc.)
  html = html.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    () => {
      strippedDangerousAttrs += 1;
      return "";
    },
  );

  // 4. Neutralize javascript:/vbscript:/data:text/html URIs in href/src/action
  html = html.replace(
    /\b(href|src|action|formaction|xlink:href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (full, attr: string, dVal?: string, sVal?: string, uVal?: string) => {
      const value = (dVal ?? sVal ?? uVal ?? "").trim();
      if (/^(?:javascript|vbscript|data:text\/html)/i.test(value)) {
        strippedDangerousAttrs += 1;
        return `${attr}="#"`;
      }
      return full;
    },
  );

  // 5. Strip CSS expression() / url(http...) from inline style attributes
  html = html.replace(
    /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    (_full, dVal?: string, sVal?: string) => {
      let styleValue = dVal ?? sVal ?? "";
      styleValue = styleValue
        .replace(/expression\([^)]*\)/gi, () => {
          strippedDangerousAttrs += 1;
          return "";
        })
        .replace(/url\(\s*['"]?https?:\/\/[^)]+\)/gi, () => {
          strippedTrackers += 1;
          return "none";
        });
      return `style="${styleValue.replace(/"/g, "'")}"`;
    },
  );

  // 6. Strip tracking pixels and block external remote images to prevent IP leaks
  html = html.replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
    const srcMatch = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(
      attrs,
    );
    const src = (srcMatch?.[1] ?? srcMatch?.[2] ?? srcMatch?.[3] ?? "").trim();

    const isTinyDimension =
      /\b(?:width|height)\s*=\s*["']?(?:0|1)(?:px)?["']?(?:\s|$)/i.test(
        attrs,
      ) ||
      /(?:width|height)\s*:\s*[01]px/i.test(attrs) ||
      /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0\b/i.test(
        attrs,
      );

    const isTrackingUrl = TRACKING_URL_PATTERNS.some((pattern) =>
      pattern.test(src),
    );

    if (isTinyDimension || isTrackingUrl) {
      strippedTrackers += 1;
      return "";
    }

    if (/^https?:\/\//i.test(src)) {
      blockedExternalImages += 1;
      const altMatch = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
      const altText = (altMatch?.[1] ?? altMatch?.[2] ?? "").trim();
      return altText
        ? `<span style="display:inline-block;padding:2px 6px;border:1px dashed #ccc;border-radius:4px;font-size:12px;color:#666;">[Blocked remote image: ${altText.replace(/</g, "&lt;")}]</span>`
        : "";
    }

    return full;
  });

  // Ensure links open safely without opener access
  html = html.replace(/<a\b([^>]*)>/gi, (full, attrs: string) => {
    const hasRel = /\brel\s*=/i.test(attrs);
    const hasTarget = /\btarget\s*=/i.test(attrs);
    if (hasRel && hasTarget) return full;
    return `<a${attrs}${hasTarget ? "" : ' target="_blank"'}${hasRel ? "" : ' rel="noopener noreferrer"'}>`;
  });

  return {
    safeHtml: html.trim(),
    stats: {
      strippedScripts,
      strippedTrackers,
      blockedExternalImages,
      strippedDangerousAttrs,
    },
  };
}

export function classifyAttachment(
  filename: string,
  contentType: string,
  sizeBytes: number,
): TempAttachmentInfo {
  const cleanName = filename.trim() || "attachment";
  const ext = cleanName.includes(".")
    ? cleanName.split(".").pop()?.toLowerCase() ?? ""
    : "";
  const mime = contentType.split(";")[0]?.trim().toLowerCase() || "application/octet-stream";

  const blocked =
    DANGEROUS_EXTENSIONS.has(ext) || DANGEROUS_MIME_TYPES.has(mime);

  return {
    filename: cleanName,
    contentType: mime,
    sizeBytes,
    blocked,
    reason: blocked
      ? `Blocked potentially unsafe attachment type (${ext ? `.${ext}` : mime}).`
      : "Attachment download disabled in zero-signup preview; metadata only.",
  };
}
