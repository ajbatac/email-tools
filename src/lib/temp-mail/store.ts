import { generateTempAlias } from "./alias";
import type { TempEmailMessage, TempInbox } from "./types";

export const TEMP_MAIL_TTL_SECONDS = 30 * 60; // 30 minutes
const TEMP_MAIL_TTL_MS = TEMP_MAIL_TTL_SECONDS * 1000;
const MAX_MEMORY_INBOXES = 2000;
const MAX_MESSAGES_PER_INBOX = 50;

interface StoredInboxEntry {
  inbox: TempInbox;
  expiresAtMs: number;
}

interface KvNamespaceLike {
  get: (key: string) => Promise<string | null>;
  put: (
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

const globalForTempMail = globalThis as typeof globalThis & {
  __tempMailInboxes?: Map<string, StoredInboxEntry>;
  __tempMailAliasIndex?: Map<string, string>;
};

function getInboxStore(): Map<string, StoredInboxEntry> {
  if (!globalForTempMail.__tempMailInboxes) {
    globalForTempMail.__tempMailInboxes = new Map<string, StoredInboxEntry>();
  }
  return globalForTempMail.__tempMailInboxes;
}

function getAliasIndex(): Map<string, string> {
  if (!globalForTempMail.__tempMailAliasIndex) {
    globalForTempMail.__tempMailAliasIndex = new Map<string, string>();
  }
  return globalForTempMail.__tempMailAliasIndex;
}

function purgeExpiredMemoryInboxes(now = Date.now()): void {
  const store = getInboxStore();
  const aliasIndex = getAliasIndex();
  for (const [id, entry] of store.entries()) {
    if (now >= entry.expiresAtMs) {
      store.delete(id);
      aliasIndex.delete(entry.inbox.localPart);
    }
  }
}

async function getKvBinding(): Promise<KvNamespaceLike | null> {
  try {
    const modName = "cloudflare:workers";
    const cf = (await import(/* webpackIgnore: true */ modName)) as {
      env?: Record<string, unknown>;
    };
    const kv = cf?.env?.TEMP_MAIL_KV as KvNamespaceLike | undefined;
    if (
      kv &&
      typeof kv.get === "function" &&
      typeof kv.put === "function" &&
      typeof kv.delete === "function"
    ) {
      return kv;
    }
  } catch {
    // Not running on Cloudflare Workers or TEMP_MAIL_KV not bound
  }
  return null;
}

function getRedisRestConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisCommand(
  command: (string | number)[],
): Promise<unknown | null> {
  const cfg = getRedisRestConfig();
  if (!cfg) return null;

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: unknown };
    return data.result ?? null;
  } catch {
    return null;
  }
}

export function createTempInboxRecord(): TempInbox {
  const { id, localPart, domain, address } = generateTempAlias();
  const now = Date.now();
  return {
    id,
    localPart,
    domain,
    address,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + TEMP_MAIL_TTL_MS).toISOString(),
    messages: [],
  };
}

export async function saveTempInbox(inbox: TempInbox): Promise<void> {
  const now = Date.now();
  purgeExpiredMemoryInboxes(now);

  const expiresAtMs = new Date(inbox.expiresAt).getTime();
  const remainingSeconds = Math.max(60, Math.ceil((expiresAtMs - now) / 1000));
  const store = getInboxStore();
  const aliasIndex = getAliasIndex();

  if (!store.has(inbox.id) && store.size >= MAX_MEMORY_INBOXES) {
    const oldestId = store.keys().next().value;
    if (oldestId) {
      const oldest = store.get(oldestId);
      if (oldest) aliasIndex.delete(oldest.inbox.localPart);
      store.delete(oldestId);
    }
  }

  store.set(inbox.id, { inbox, expiresAtMs });
  aliasIndex.set(inbox.localPart, inbox.id);

  const serialized = JSON.stringify(inbox);

  const redis = getRedisRestConfig();
  if (redis) {
    await Promise.all([
      redisCommand(["SET", `tempmail:inbox:${inbox.id}`, serialized, "EX", remainingSeconds]),
      redisCommand(["SET", `tempmail:alias:${inbox.localPart}`, inbox.id, "EX", remainingSeconds]),
    ]);
  }

  const kv = await getKvBinding();
  if (kv) {
    await Promise.all([
      kv.put(`tempmail:inbox:${inbox.id}`, serialized, {
        expirationTtl: remainingSeconds,
      }),
      kv.put(`tempmail:alias:${inbox.localPart}`, inbox.id, {
        expirationTtl: remainingSeconds,
      }),
    ]);
  }
}

export async function getTempInbox(id: string): Promise<TempInbox | null> {
  const normalizedId = id.trim().toLowerCase();
  const now = Date.now();
  purgeExpiredMemoryInboxes(now);

  const store = getInboxStore();
  const mem = store.get(normalizedId);
  if (mem) {
    if (now >= mem.expiresAtMs) {
      store.delete(normalizedId);
      getAliasIndex().delete(mem.inbox.localPart);
      return null;
    }
    return mem.inbox;
  }

  const redisResult = await redisCommand(["GET", `tempmail:inbox:${normalizedId}`]);
  if (typeof redisResult === "string") {
    const parsed = JSON.parse(redisResult) as TempInbox;
    const expiresAtMs = new Date(parsed.expiresAt).getTime();
    if (now < expiresAtMs) {
      store.set(parsed.id, { inbox: parsed, expiresAtMs });
      getAliasIndex().set(parsed.localPart, parsed.id);
      return parsed;
    }
  }

  const kv = await getKvBinding();
  if (kv) {
    const raw = await kv.get(`tempmail:inbox:${normalizedId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as TempInbox;
      const expiresAtMs = new Date(parsed.expiresAt).getTime();
      if (now < expiresAtMs) {
        store.set(parsed.id, { inbox: parsed, expiresAtMs });
        getAliasIndex().set(parsed.localPart, parsed.id);
        return parsed;
      }
    }
  }

  return null;
}

export async function findTempInboxByLocalPart(
  localPart: string,
): Promise<TempInbox | null> {
  const normalized = localPart.trim().toLowerCase();
  purgeExpiredMemoryInboxes();

  const indexedId = getAliasIndex().get(normalized);
  if (indexedId) {
    const inbox = await getTempInbox(indexedId);
    if (inbox) return inbox;
  }

  const redisId = await redisCommand(["GET", `tempmail:alias:${normalized}`]);
  if (typeof redisId === "string" && redisId) {
    return getTempInbox(redisId);
  }

  const kv = await getKvBinding();
  if (kv) {
    const kvId = await kv.get(`tempmail:alias:${normalized}`);
    if (kvId) return getTempInbox(kvId);
  }

  return null;
}

export async function appendMessageToTempInbox(
  inbox: TempInbox,
  message: TempEmailMessage,
): Promise<TempInbox> {
  const updated: TempInbox = {
    ...inbox,
    messages: [message, ...inbox.messages].slice(0, MAX_MESSAGES_PER_INBOX),
  };
  await saveTempInbox(updated);
  return updated;
}

export async function deleteTempInbox(id: string): Promise<void> {
  const normalizedId = id.trim().toLowerCase();
  const store = getInboxStore();
  const existing = store.get(normalizedId);

  if (existing) {
    getAliasIndex().delete(existing.inbox.localPart);
    store.delete(normalizedId);
  }

  if (getRedisRestConfig()) {
    await redisCommand(["DEL", `tempmail:inbox:${normalizedId}`]);
    if (existing) {
      await redisCommand(["DEL", `tempmail:alias:${existing.inbox.localPart}`]);
    }
  }

  const kv = await getKvBinding();
  if (kv) {
    await kv.delete(`tempmail:inbox:${normalizedId}`);
    if (existing) {
      await kv.delete(`tempmail:alias:${existing.inbox.localPart}`);
    }
  }
}
