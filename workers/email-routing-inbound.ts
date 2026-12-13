/**
 * Cloudflare Email Routing Worker for Spam & Deliverability Checker.
 * Bind an Email Routing catch-all or `check-*` rule to this Worker so
 * incoming test emails are forwarded to `/api/spam-checker/inbound` within seconds.
 */
interface InboundEnv {
  INBOUND_WEBHOOK_URL: string; // e.g. https://tools.emailsig.website/api/spam-checker/inbound
  SPAM_CHECKER_WEBHOOK_SECRET?: string;
}

interface ForwardableEmailMessage {
  readonly from: string;
  readonly to: string;
  readonly raw: ReadableStream<Uint8Array>;
}

const worker = {
  async email(message: ForwardableEmailMessage, env: InboundEnv): Promise<void> {
    const rawEmail = await new Response(message.raw).text();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (env.SPAM_CHECKER_WEBHOOK_SECRET) {
      headers.Authorization = `Bearer ${env.SPAM_CHECKER_WEBHOOK_SECRET}`;
    }

    const response = await fetch(env.INBOUND_WEBHOOK_URL, {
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
