"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * A string list persisted in localStorage and shared live between every
 * component (and tab) using the same key.
 */
const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, { raw: string | null; value: string[] }>();
const EMPTY: string[] = [];

function read(key: string): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return EMPTY;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value: string[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    value = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache.set(key, { raw, value });
  return value;
}

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

export function useLocalList(key: string) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const set = listeners.get(key) ?? new Set();
      set.add(cb);
      listeners.set(key, set);
      const onStorage = (e: StorageEvent) => e.key === key && cb();
      window.addEventListener("storage", onStorage);
      return () => {
        set.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key],
  );
  const list = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);

  const write = useCallback(
    (next: string[]) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* private mode / quota: favourites simply won't persist */
      }
      emit(key);
    },
    [key],
  );

  const toggle = useCallback(
    (item: string) => {
      const current = read(key);
      const next = current.includes(item) ? current.filter((x) => x !== item) : [item, ...current];
      write(next);
      return next.includes(item);
    },
    [key, write],
  );

  const remove = useCallback((item: string) => write(read(key).filter((x) => x !== item)), [key, write]);

  return { list, toggle, remove, has: (item: string) => list.includes(item) };
}

/** Favourite = a look composition: `${lookSlug}~${variantId}`. */
export const FAVORITES_KEY = "favorites:looks";
export const favoriteId = (lookSlug: string, variantId: string) => `${lookSlug}~${variantId}`;
export const parseFavoriteId = (id: string) => {
  const [slug, variant] = id.split("~");
  return { slug, variant };
};
