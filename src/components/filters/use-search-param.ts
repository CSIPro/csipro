"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useSyncExternalStore,
  useTransition,
} from "react";

// The query string most recently asked for, until the router catches up.
// `useSearchParams()` only changes once the server has rendered the new URL,
// so without this a second change made in the meantime (two filters ticked
// in a row, or a filter while a search loads) would start from the old URL
// and undo the first. Shared by every filter on the page.
// Kept with its page, so it never leaks into another one.
let pendingQuery: string | null = null;
let pendingPath: string | null = null;
const listeners = new Set<() => void>();

const setPendingQuery = (query: string | null, path: string | null = null) => {
  pendingQuery = query;
  pendingPath = path;
  listeners.forEach((listener) => listener());
};

// Back and forward jump to another URL: whatever was pending no longer applies.
const clearOnHistory = () => setPendingQuery(null);

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) window.addEventListener("popstate", clearOnHistory);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("popstate", clearOnHistory);
    }
  };
};

// Reads and writes one URL search param, so filters survive a reload, can be
// shared as a link, and are rendered by the server page. Changing a filter
// always drops `page`, because page 3 of the old results may not exist.
export const useSearchParam = (param: string) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const stored = useSyncExternalStore(
    subscribe,
    () => pendingQuery,
    () => null,
  );
  const pending = pendingPath === pathname ? stored : null;

  const current = searchParams.toString();

  // Once the URL shows what was asked for, the router has caught up.
  useEffect(() => {
    if (pendingQuery !== null && pendingQuery === current) {
      setPendingQuery(null);
    }
  }, [current]);

  const value = new URLSearchParams(pending ?? current).get(param);

  const setValue = useCallback(
    (next: string | null) => {
      const params = new URLSearchParams(
        pendingPath === pathname && pendingQuery !== null
          ? pendingQuery
          : current,
      );

      if (next) {
        params.set(param, next);
      } else {
        params.delete(param);
      }
      params.delete("page");

      const query = params.toString();
      setPendingQuery(query, pathname);
      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, {
          scroll: false,
        });
      });
    },
    [current, param, pathname, router],
  );

  return { value, setValue, isPending };
};

// Every value picked across several comma-separated params, following the
// same pending URL as the filters themselves.
export const useFilterValues = (params: Array<string>) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const stored = useSyncExternalStore(
    subscribe,
    () => pendingQuery,
    () => null,
  );
  const query = new URLSearchParams(
    pendingPath === pathname && stored !== null
      ? stored
      : searchParams.toString(),
  );

  return params.flatMap(
    (param) => query.get(param)?.split(",").filter(Boolean) ?? [],
  );
};
