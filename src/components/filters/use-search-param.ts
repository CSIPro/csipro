"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

// Reads and writes one URL search param, so filters survive a reload, can be
// shared as a link, and are rendered by the server page. Changing a filter
// always drops `page`, because page 3 of the old results may not exist.
export const useSearchParam = (param: string) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const value = searchParams.get(param);

  const setValue = useCallback(
    (next: string | null) => {
      const params = new URLSearchParams(searchParams.toString());

      if (next) {
        params.set(param, next);
      } else {
        params.delete(param);
      }
      params.delete("page");

      const query = params.toString();
      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, {
          scroll: false,
        });
      });
    },
    [param, pathname, router, searchParams],
  );

  return { value, setValue, isPending };
};
