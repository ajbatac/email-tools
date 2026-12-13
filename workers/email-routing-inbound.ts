/**
 * Cloudflare Email Routing Worker for Spam & Deliverability Checker and Temporary Inbox.
 * Routes `check-*` recipients to `/api/spam-checker/inbound` and all other
 * aliases (e.g., `swift.fox82@...`) to `/api/temp-mail/inbound`.
 */
interface InboundEnv {
  INBOUND_WEBHOOK_URL: string; // e.g. https://tools.emailsig.website/api/spam-checker/inbound
  TEMP_MAIL_INBOUND_URL?: string; // e.g. https://tools.emailsig.website/api/temp-mail/inbound
  SPAM_CHECKER_WEBHOOK_SECRET?: string;
  TEMP_MAIL_WEBHOOK_SECRET?: string;
}

interface ForwardableEmailMessage {
  readonly from: string;
  readonly to: string;
  readonly raw: ReadableStream<Uint8Array>;
}

const worker = {
  async email(message: ForwardableEmailMessage, env: InboundEnv): Promise<void> {
    const rawEmail = await new Response(message.raw).text();
    const isSpamSeed = /^check-[a-z0-9]+@/i.test(message.to.trim());

    const targetUrl = isSpamSeed
      ? env.INBOUND_WEBHOOK_URL
      : env.TEMP_MAIL_INBOUND_URL ||
        env.INBOUND_WEBHOOK_URL.replace(
          "/api/spam-checker/inbound",
          "/api/temp-mail/inbound",
        );

    const secret = isSpamSeed
      ? env.SPAM_CHECKER_WEBHOOK_SECRET
      : env.TEMP_MAIL_WEBHOOK_SECRET || env.SPAM_CHECKER_WEBHOOK_SECRET;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (secret) {
      headers.Authorization = `Bearer ${secret}`;
    }

    const response = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        to: message.to,
        rawEmail,
      }),
    });

    if (!response.ok) {
      throw new Error(`Inbound webhook failed with HTTP ${response.status}`);
    }
  },
};

export default worker;
