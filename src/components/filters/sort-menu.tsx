"use client";

import { ArrowDownWideNarrow, Check } from "lucide-react";
import { FC, useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { FilterOption } from "./filter-tabs";
import { useSearchParam } from "./use-search-param";

interface Props {
  /** URL search param this control writes. Defaults to "orden". */
  param?: string;
  /** The first option is the default and clears the param when picked. */
  options: Array<FilterOption>;
  label?: string;
  className?: string;
}

// A round icon button that opens a small list of sort orders.
export const SortMenu: FC<Props> = ({
  param = "orden",
  options,
  label = "Ordenar",
  className,
}) => {
  const { value, setValue } = useSearchParam(param);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const current =
    options.find((option) => option.value === value) ?? options[0];

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={cn(
          "flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          open || value
            ? "border-primary-light bg-primary/20 text-white"
            : "border-primary-light/50 bg-primary/10 text-primary-light hover:border-primary-light hover:bg-primary/20",
        )}
      >
        <ArrowDownWideNarrow size={18} aria-hidden />
        <span className="hidden sm:inline">{current.label}</span>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 min-w-48 overflow-hidden rounded-xl border border-white/10 bg-surface p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)] animate-in fade-in-0 zoom-in-95"
        >
          <p className="px-3 pb-1 pt-2 text-xs text-white/45">{label}</p>
          {options.map((option, index) => {
            const isSelected = option.value === current.value;

            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setValue(index === 0 ? null : option.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline-none",
                  isSelected ? "text-white" : "text-white/70",
                )}
              >
                {option.label}
                {isSelected ? (
                  <Check size={16} className="text-primary-light" aria-hidden />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
