import { randomBytes } from "node:crypto";
import net from "node:net";

import type { MxRecordInfo, SmtpCheckResult } from "./types";

const SMTP_PORT = 25;
const SMTP_CONNECT_TIMEOUT_MS = 4500;
const SMTP_COMMAND_TIMEOUT_MS = 4500;

interface SmtpReply {
  code: number;
  message: string;
}

const IP_OR_POLICY_BLOCK_PATTERNS = [
  /spamhaus/i,
  /block(ed)?\s*(list|by)/i,
  /blacklist/i,
  /dnsbl/i,
  /rbl/i,
  /relay\s+access\s+denied/i,
  /client\s+host\s+rejected/i,
  /service\s+unavailable/i,
  /not\s+authorized\s+to\s+send/i,
  /poor\s+reputation/i,
  /5\.7\.\d+/,
  /4\.7\.\d+/,
];

const MAILBOX_NOT_FOUND_PATTERNS = [
  /user\s+unknown/i,
  /no\s+such\s+user/i,
  /does\s+not\s+exist/i,
  /doesn['’]?t\s+exist/i,
  /unknown\s+(user|recipient|account|address)/i,
  /recipient\s+rejected/i,
  /mailbox\s+(unavailable|not\s+found|disabled|inactive)/i,
  /invalid\s+(recipient|mailbox|user|address)/i,
  /account\s+(disabled|inactive|not\s+found)/i,
  /5\.1\.1\b/,
  /5\.1\.10\b/,
];

function isPolicyOrIpBlock(reply: SmtpReply): boolean {
  if (MAILBOX_NOT_FOUND_PATTERNS.some((pattern) => pattern.test(reply.message))) {
    return false;
  }
  return IP_OR_POLICY_BLOCK_PATTERNS.some((pattern) =>
    pattern.test(reply.message),
  );
}

class SmtpClientSession {
  private readonly host: string;
  private socket: net.Socket;
  private buffer = "";
  private lines: string[] = [];
  private pendingResolve: ((reply: SmtpReply) => void) | null = null;
  private pendingReject: ((err: Error) => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private closed = false;

  constructor(host: string) {
    this.host = host;
    this.socket = new net.Socket();
  }

  private clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private rejectPending(err: Error) {
    this.clearTimer();
    const reject = this.pendingReject;
    this.pendingResolve = null;
    this.pendingReject = null;
    if (reject) reject(err);
  }

  private tryConsumeReply() {
    if (!this.pendingResolve) return;

    while (this.buffer.includes("\n")) {
      const newlineIndex = this.buffer.indexOf("\n");
      const rawLine = this.buffer.slice(0, newlineIndex).replace(/\r$/, "");
      this.buffer = this.buffer.slice(newlineIndex + 1);

      if (!rawLine) continue;
      this.lines.push(rawLine);

      const match = /^(\d{3})([ -])(.*)$/.exec(rawLine);
      if (!match) {
        this.clearTimer();
        const resolve = this.pendingResolve;
        const message = this.lines.join(" | ");
        this.lines = [];
        this.pendingResolve = null;
        this.pendingReject = null;
        resolve({ code: 0, message });
        return;
      }

      if (match[2] === " ") {
        this.clearTimer();
        const code = Number.parseInt(match[1], 10);
        const message = this.lines.join(" | ");
        this.lines = [];
        const resolve = this.pendingResolve;
        this.pendingResolve = null;
        this.pendingReject = null;
        resolve({ code, message });
        return;
      }
    }
  }

  connect(): Promise<SmtpReply> {
    return new Promise<SmtpReply>((resolve, reject) => {
      this.pendingResolve = resolve;
      this.pendingReject = reject;

      this.timer = setTimeout(() => {
        this.rejectPending(new Error("SMTP_CONNECT_TIMEOUT"));
        this.close();
      }, SMTP_CONNECT_TIMEOUT_MS);

      this.socket.on("data", (chunk: Buffer) => {
        this.buffer += chunk.toString("utf8");
        this.tryConsumeReply();
      });

      this.socket.on("error", (err: Error) => {
        this.rejectPending(err);
      });

      this.socket.on("close", () => {
        this.closed = true;
        this.rejectPending(new Error("SMTP_CONNECTION_CLOSED"));
      });

      this.socket.connect(SMTP_PORT, this.host);
    });
  }

  sendCommand(command: string): Promise<SmtpReply> {
    if (this.closed) {
      return Promise.reject(new Error("SMTP_CONNECTION_CLOSED"));
    }

    return new Promise<SmtpReply>((resolve, reject) => {
      this.pendingResolve = resolve;
      this.pendingReject = reject;
      this.lines = [];

      this.timer = setTimeout(() => {
        this.rejectPending(new Error("SMTP_COMMAND_TIMEOUT"));
        this.close();
      }, SMTP_COMMAND_TIMEOUT_MS);

      this.socket.write(`${command}\r\n`);
      this.tryConsumeReply();
    });
  }

  close() {
    this.clearTimer();
    if (!this.closed) {
      this.closed = true;
      try {
        this.socket.write("QUIT\r\n");
      } catch {
        // Ignore write failures during teardown
      }
      this.socket.destroy();
    }
  }
}

async function pingSingleMx(
  email: string,
  domain: string,
  mxHost: string,
): Promise<SmtpCheckResult> {
  const heloDomain = process.env.SMTP_HELO_DOMAIN?.trim() || "localhost";
  const probeFrom =
    process.env.SMTP_PROBE_FROM?.trim() || `verify@${heloDomain}`;
  const session = new SmtpClientSession(mxHost);

  try {
    const banner = await session.connect();
    if (banner.code < 200 || banner.code >= 400) {
      return {
        state: "unknown",
        mxHost,
        code: banner.code || null,
        response: banner.message,
        catchAll: null,
        reason: `SMTP server ${mxHost} did not accept connection (code ${banner.code || "unknown"}).`,
      };
    }

    let heloReply = await session.sendCommand(`EHLO ${heloDomain}`);
    if (heloReply.code >= 500) {
      heloReply = await session.sendCommand(`HELO ${heloDomain}`);
    }
    if (heloReply.code < 200 || heloReply.code >= 400) {
      return {
        state: "unknown",
        mxHost,
        code: heloReply.code,
        response: heloReply.message,
        catchAll: null,
        reason: `SMTP server ${mxHost} declined HELO/EHLO handshake.`,
      };
    }

    const mailFromReply = await session.sendCommand(
      `MAIL FROM:<${probeFrom}>`,
    );
    if (mailFromReply.code < 200 || mailFromReply.code >= 400) {
      return {
        state: "unknown",
        mxHost,
        code: mailFromReply.code,
        response: mailFromReply.message,
        catchAll: null,
        reason: `SMTP server ${mxHost} deferred MAIL FROM probe (${mailFromReply.code}).`,
      };
    }

    const rcptReply = await session.sendCommand(`RCPT TO:<${email}>`);

    if (rcptReply.code === 250 || rcptReply.code === 251) {
      // Check catch-all behavior with a random nonexistent address on the same domain
      const probeToken = randomBytes(8).toString("hex");
      const catchAllTarget = `probe-${probeToken}@${domain}`;
      let catchAll: boolean | null = null;

      try {
        const catchAllReply = await session.sendCommand(
          `RCPT TO:<${catchAllTarget}>`,
        );
        if (catchAllReply.code === 250 || catchAllReply.code === 251) {
          catchAll = true;
        } else if (catchAllReply.code >= 500 && catchAllReply.code < 600) {
          catchAll = false;
        }
      } catch {
        catchAll = null;
      }

      if (catchAll === true) {
        return {
          state: "catch_all",
          mxHost,
          code: rcptReply.code,
          response: rcptReply.message,
          catchAll: true,
          reason: `MX server ${mxHost} accepts mail for any address on '${domain}' (Catch-All configured), so individual mailbox existence cannot be guaranteed.`,
        };
      }

      return {
        state: "accepted",
        mxHost,
        code: rcptReply.code,
        response: rcptReply.message,
        catchAll,
        reason: `MX server ${mxHost} accepted RCPT TO for this mailbox without sending an email.`,
      };
    }

    if (rcptReply.code >= 500 && rcptReply.code < 600) {
      if (isPolicyOrIpBlock(rcptReply)) {
        return {
          state: "unknown",
          mxHost,
          code: rcptReply.code,
          response: rcptReply.message,
          catchAll: null,
          reason: `MX server ${mxHost} blocked the unauthenticated probe IP/policy (${rcptReply.code}), so mailbox existence could not be confirmed.`,
        };
      }

      return {
        state: "rejected",
        mxHost,
        code: rcptReply.code,
        response: rcptReply.message,
        catchAll: false,
        reason: `MX server ${mxHost} rejected the recipient mailbox (${rcptReply.code}).`,
      };
    }

    return {
      state: "unknown",
      mxHost,
      code: rcptReply.code,
      response: rcptReply.message,
      catchAll: null,
      reason: `MX server ${mxHost} returned a temporary deferral/greylisting response (${rcptReply.code}).`,
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    const message = (error as Error)?.message ?? "";
    const timedOut =
      message === "SMTP_CONNECT_TIMEOUT" ||
      message === "SMTP_COMMAND_TIMEOUT" ||
      code === "ETIMEDOUT";
    const port25Restricted =
      code === "EACCES" ||
      /port\s*25|not\s+allowed|forbidden|disallowed|connect\s+blocked/i.test(
        message,
      );

    return {
      state: "unknown",
      mxHost,
      code: null,
      response: code ?? (message || null),
      catchAll: null,
      reason: port25Restricted
        ? `Outbound port 25 to ${mxHost} is restricted by the hosting runtime (e.g., Cloudflare Workers). Configure SMTP_PROBE_URL to delegate RCPT TO checks.`
        : timedOut
          ? `SMTP handshake to ${mxHost}:25 timed out (outbound port 25 may be restricted by your network/host).`
          : `Could not complete SMTP handshake with ${mxHost}:25 (${code ?? (message || "connection error")}).`,
    };
  } finally {
    session.close();
  }
}

async function pingViaExternalProbe(
  probeUrl: string,
  email: string,
  domain: string,
  mxRecords: MxRecordInfo[],
): Promise<SmtpCheckResult> {
  const probeSecret = process.env.SMTP_PROBE_SECRET?.trim();
  try {
    const response = await fetch(probeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(probeSecret ? { Authorization: `Bearer ${probeSecret}` } : {}),
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ email, domain, mxRecords }),
    });

    if (!response.ok) {
      return {
        state: "unknown",
        mxHost: mxRecords[0]?.exchange ?? null,
        code: response.status,
        response: null,
        catchAll: null,
        reason: `External SMTP probe endpoint returned HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as Partial<SmtpCheckResult>;
    const validStates = new Set([
      "accepted",
      "rejected",
      "catch_all",
      "unknown",
      "skipped",
    ]);

    if (!data.state || !validStates.has(data.state)) {
      return {
        state: "unknown",
        mxHost: mxRecords[0]?.exchange ?? null,
        code: null,
        response: null,
        catchAll: null,
        reason: "External SMTP probe endpoint returned an invalid payload.",
      };
    }

    return {
      state: data.state,
      mxHost: data.mxHost ?? mxRecords[0]?.exchange ?? null,
      code: typeof data.code === "number" ? data.code : null,
      response: typeof data.response === "string" ? data.response : null,
      catchAll: typeof data.catchAll === "boolean" ? data.catchAll : null,
      reason:
        typeof data.reason === "string" && data.reason
          ? data.reason
          : "Verified via external SMTP probe relay.",
    };
  } catch (error) {
    const message = (error as Error)?.message ?? "request failed";
    return {
      state: "unknown",
      mxHost: mxRecords[0]?.exchange ?? null,
      code: null,
      response: null,
      catchAll: null,
      reason: `External SMTP probe request failed (${message}).`,
    };
  }
}

export async function pingSmtpMailbox(
  email: string,
  domain: string,
  mxRecords: MxRecordInfo[],
): Promise<SmtpCheckResult> {
  if (mxRecords.length === 0) {
    return {
      state: "skipped",
      mxHost: null,
      code: null,
      response: null,
      catchAll: null,
      reason: "Skipped SMTP ping because no active MX servers were found.",
    };
  }

  const probeUrl = process.env.SMTP_PROBE_URL?.trim();
  if (probeUrl) {
    return pingViaExternalProbe(probeUrl, email, domain, mxRecords);
  }

  const candidates = mxRecords.slice(0, 2);
  let lastResult: SmtpCheckResult | null = null;

  for (const mx of candidates) {
    const result = await pingSingleMx(email, domain, mx.exchange);
    lastResult = result;
    if (result.state !== "unknown") {
      return result;
    }
  }

  return (
    lastResult ?? {
      state: "unknown",
      mxHost: null,
      code: null,
      response: null,
      catchAll: null,
      reason: "SMTP handshake could not be completed.",
    }
  );
}
