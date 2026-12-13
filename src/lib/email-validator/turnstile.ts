export const TURNSTILE_ACTION = "validate-email";

export interface TurnstileConfigStatus {
  configured: boolean;
  siteKey: string | null;
}

export interface TurnstileVerifyOutcome {
  ok: boolean;
  enforced: boolean;
  error?: string;
}

function getExpectedHostnames(): Set<string> {
  return new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );
}

export function getTurnstileConfigStatus(): TurnstileConfigStatus {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;
  const secret = process.env.TURNSTILE_SECRET?.trim() || null;

  return {
    configured: Boolean(siteKey && secret),
    siteKey,
  };
}

export async function verifyTurnstileToken(
  token: unknown,
  remoteip?: string,
): Promise<TurnstileVerifyOutcome> {
  const secret = process.env.TURNSTILE_SECRET?.trim() || "";
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
  const enforceFlag = process.env.TURNSTILE_ENFORCE === "true";

  // Allow local evaluation before Turnstile keys are supplied manually.
  // If any Turnstile key or strict flag is present, enforce fail-closed verification.
  if (!secret && !siteKey && !enforceFlag) {
    return { ok: true, enforced: false };
  }

  const expectedHostnames = getExpectedHostnames();

  if (
    !secret ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048 ||
    expectedHostnames.size === 0
  ) {
    return {
      ok: false,
      enforced: true,
      error: "Turnstile verification is required.",
    };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      ...(remoteip ? { remoteip } : {}),
    });

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body,
      },
    );

    if (!response.ok) {
      return {
        ok: false,
        enforced: true,
        error: "Turnstile verification service returned an error.",
      };
    }

    const result = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };

    if (
      result.success !== true ||
      result.action !== TURNSTILE_ACTION ||
      typeof result.hostname !== "string" ||
      !expectedHostnames.has(result.hostname)
    ) {
      return {
        ok: false,
        enforced: true,
        error: "Turnstile verification failed. Please retry.",
      };
    }

    return { ok: true, enforced: true };
  } catch {
    return {
      ok: false,
      enforced: true,
      error: "Unable to verify Turnstile token.",
    };
  }
}
