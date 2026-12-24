"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ChevronUp, Plus, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  filterBoard,
  limits,
  validateAction,
  validKey,
  type BoardAction,
  type FeatureRequest,
} from "@/lib/requests/board";

const storageKey = "email-tools:board-key";

function getKey(create: boolean) {
  try {
    const existing = localStorage.getItem(storageKey);
    if (validKey(existing)) return existing;
    if (create) {
      const key = crypto.randomUUID();
      localStorage.setItem(storageKey, key);
      return key;
    }
  } catch {
    if (create)
      throw new Error(
        "Enable browser storage to vote or suggest an idea. You can still search the board.",
      );
  }
  return null;
}

async function requestBoard(action?: BoardAction) {
  const key = getKey(Boolean(action));
  const headers = new Headers();
  if (key) headers.set("X-Board-Key", key);
  if (action) headers.set("Content-Type", "application/json");
  const response = await fetch("/api/requests", {
    method: action ? "POST" : "GET",
    headers,
    body: action ? JSON.stringify(action) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  }).catch(() => null);
  const data = (await response?.json().catch(() => null)) as {
    items?: FeatureRequest[];
    error?: string;
  } | null;
  if (!response?.ok || !Array.isArray(data?.items))
    throw new Error(
      data?.error ||
        "Couldn’t reach the board. Check your connection and retry.",
    );
  return data.items;
}

export function FeatureBoard() {
  const [items, setItems] = useState<FeatureRequest[] | null>(null);
  const [search, setSearch] = useState("");
  const [mine, setMine] = useState(false);
  const [newest, setNewest] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const version = useRef(0);
  const writing = useRef(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const suggestRef = useRef<HTMLButtonElement>(null);

  const refresh = useCallback(async () => {
    if (writing.current) return;
    const current = ++version.current;
    setRefreshing(true);
    try {
      const rows = await requestBoard();
      if (current !== version.current) return;
      setItems(rows);
      setError("");
    } catch (err) {
      if (current === version.current) setError((err as Error).message);
    } finally {
      if (current === version.current) setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => void refresh(), 0);
    function visible() {
      if (!document.hidden) void refresh();
    }
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);

  function resetFilters() {
    setSearch("");
    setMine(false);
    setNewest(false);
  }
  async function save(action: BoardAction) {
    if (writing.current) return;
    writing.current = true;
    version.current++;
    setRefreshing(false);
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const rows = await requestBoard(action);
      setItems(rows);
      if (action.action === "suggest") {
        setTitle("");
        setDetails("");
        setShowForm(false);
        resetFilters();
        setNotice(
          "Thanks! Your idea is visible only to you and reviewers until approved.",
        );
        suggestRef.current?.focus();
      } else {
        setNotice(action.voted ? "Vote added." : "Vote removed.");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const action = validateAction({ action: "suggest", title, details });
    if (typeof action === "string") {
      setError(action);
      setNotice("");
      return;
    }
    void save(action);
  }
  const results = filterBoard(items ?? [], search, mine, newest);
  const pending = results.filter((item) => !item.published);
  const published = results.filter((item) => item.published);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-auto basis-60">
          <Search
            className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            className="h-11 rounded-xl bg-card pl-9"
            placeholder="Search ideas and descriptions"
            aria-label="Search feature requests"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          className="h-11 rounded-xl"
          ref={suggestRef}
          aria-expanded={showForm}
          onClick={() => {
            setShowForm(!showForm);
            setNotice("");
            setError("");
            if (!showForm)
              requestAnimationFrame(() => titleRef.current?.focus());
          }}
        >
          {showForm ? <X /> : <Plus />}
          {showForm ? "Close form" : "Suggest an idea"}
        </Button>
      </div>
      {showForm && (
        <form
          onSubmit={submit}
          className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6"
        >
          <h2 className="text-lg font-bold">Suggest a feature</h2>
          <p className="text-sm text-muted-foreground">
            Approved ideas appear publicly. Leave out personal details, links,
            email addresses and message contents.
          </p>
          <label className="block text-sm font-semibold">
            Title
            <Input
              ref={titleRef}
              className="mt-2 h-11"
              placeholder="What would you like to do?"
              required
              minLength={limits.title[0]}
              maxLength={limits.title[1]}
              value={title}
              disabled={saving}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Description
            <textarea
              className="mt-2 block w-full rounded-xl border bg-background p-3 font-normal focus-visible:ring-2 focus-visible:ring-ring"
              rows={4}
              placeholder="What problem would this solve?"
              required
              minLength={limits.details[0]}
              maxLength={limits.details[1]}
              value={details}
              disabled={saving}
              onChange={(e) => setDetails(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {details.length} / {limits.details[1]} characters
            </span>
            <Button type="submit" className="min-h-11" disabled={saving}>
              Submit for review
            </Button>
          </div>
        </form>
      )}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/40 bg-card p-3 text-sm"
        >
          {error}
          <Button
            variant="outline"
            onClick={() => void refresh()}
            disabled={refreshing}
          >
            Reload board
          </Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={mine ? "default" : "outline"}
          aria-pressed={mine}
          className="h-11 rounded-full"
          onClick={() => setMine(!mine)}
        >
          My votes
        </Button>
        <select
          aria-label="Sort requests"
          className="h-11 rounded-full border bg-card px-3 text-sm font-medium"
          value={newest ? "new" : "top"}
          onChange={(e) => setNewest(e.target.value === "new")}
        >
          <option value="top">Most votes</option>
          <option value="new">Newest</option>
        </select>
        <Button
          variant="ghost"
          className="ml-auto size-11"
          aria-label="Refresh requests"
          disabled={refreshing || saving}
          onClick={() => void refresh()}
        >
          <RefreshCw className={refreshing ? "motion-safe:animate-spin" : ""} />
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {items === null
          ? error
            ? "Board unavailable"
            : "Loading ideas..."
          : `${published.length} open ${published.length === 1 ? "request" : "requests"}`}{" "}
        {notice}
      </p>
      {pending.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Your ideas in review</h2>
          {pending.map((item) => (
            <article
              className="rounded-xl border border-dashed bg-muted/40 p-4 [overflow-wrap:anywhere]"
              key={item.id}
            >
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.details}
              </p>
            </article>
          ))}
        </section>
      )}
      {published.length > 0 && (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
          {published.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 p-4 sm:gap-5 sm:p-5"
            >
              <Button
                variant={item.voted ? "default" : "outline"}
                className="h-auto min-h-16 min-w-14 flex-col gap-0.5 rounded-xl px-2 font-bold tabular-nums"
                disabled={saving}
                aria-pressed={item.voted}
                aria-label={`${item.voted ? "Remove vote for" : "Vote for"} ${item.title}, ${item.votes} ${item.votes === 1 ? "vote" : "votes"}`}
                onClick={() =>
                  void save({ action: "vote", id: item.id, voted: !item.voted })
                }
              >
                <ChevronUp />
                {item.votes}
              </Button>
              <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
                <h2 className="font-bold">{item.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.details}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {items && results.length === 0 && (
        <div className="space-y-3 rounded-2xl border bg-card p-6 text-center">
          <p>{mine ? "No matching votes yet." : "No matching ideas yet."}</p>
          <Button variant="outline" onClick={resetFilters}>
            Show all requests
          </Button>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        One vote per idea in this browser. Select a vote again to remove it.
        Clearing site data disconnects this browser from your votes and pending
        ideas.
      </p>
    </div>
  );
}
