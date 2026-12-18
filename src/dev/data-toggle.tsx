"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

// Dev-only switch between the CMS and the fixtures in fixtures.ts. Rendered by
// the root layout only under `next dev`. The choice lives in ?data=… (and a
// cookie, so it follows you to other pages).
const OPTIONS = [
  { value: "live", label: "CMS" },
  { value: "demo", label: "Demo data" },
  { value: "worst", label: "Worst case" },
  { value: "empty", label: "Empty" },
  { value: "one", label: "One" },
  { value: "no-dates", label: "Event without dates" },
  { value: "many", label: "100 events" },
] as const;

const readCookie = () =>
  document.cookie.match(/(?:^|; )csipro-fixture=([^;]*)/)?.[1] ?? "live";

export const DataToggle = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [current, setCurrent] = useState<string>("live");

  useEffect(() => {
    setCurrent(searchParams.get("data") ?? readCookie());
  }, [searchParams]);

  const pick = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("data", value);
    setCurrent(value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div
      role="radiogroup"
      aria-label="Fixture data"
      style={{
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2147483647,
        display: "flex",
        gap: 2,
        padding: 3,
        borderRadius: 999,
        background: "#e5e5e5",
        boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
        font: "12px/1 system-ui, sans-serif",
        maxWidth: "calc(100vw - 16px)",
        overflowX: "auto",
      }}
    >
      {OPTIONS.map((option) => {
        const active = option.value === current;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => pick(option.value)}
            style={{
              border: 0,
              borderRadius: 999,
              padding: "6px 10px",
              whiteSpace: "nowrap",
              cursor: "pointer",
              color: "#171717",
              background: active ? "#fff" : "transparent",
              boxShadow: active ? "0 1px 2px rgba(0,0,0,0.2)" : "none",
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
