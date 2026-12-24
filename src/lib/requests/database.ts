import type { Query } from "./store";

interface Database {
  prepare(sql: string): {
    bind(...args: (string | number)[]): {
      all(): Promise<{ results: Record<string, unknown>[] }>;
    };
  };
}

let development: Promise<Query> | undefined;
async function localDatabase(): Promise<Query> {
  const moduleName = "node:sqlite";
  const { DatabaseSync } = (await import(
    /* webpackIgnore: true */ moduleName
  )) as {
    DatabaseSync: new (file: string) => {
      exec(sql: string): void;
      prepare(sql: string): {
        all(...args: (number | string)[]): Record<string, unknown>[];
      };
    };
  };
  const { readFile } = await import("node:fs/promises");
  const db = new DatabaseSync(":memory:");
  db.exec(await readFile("migrations/0001_feature_requests.sql", "utf8"));
  return async (sql, ...args) => db.prepare(sql).all(...args);
}

export async function getDatabase(): Promise<Query> {
  if (
    process.env.NODE_ENV === "development" &&
    globalThis.navigator?.userAgent !== "Cloudflare-Workers"
  ) {
    return (development ??= localDatabase());
  }
  const moduleName = "cloudflare:workers";
  const { env } = (await import(/* webpackIgnore: true */ moduleName)) as {
    env: { FEATURE_BOARD: Database };
  };
  return async (sql, ...args) =>
    (
      await env.FEATURE_BOARD.prepare(sql)
        .bind(...args)
        .all()
    ).results;
}
