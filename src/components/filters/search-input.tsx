"use client";

import { Search, X } from "lucide-react";
import { FC, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { useSearchParam } from "./use-search-param";

interface Props {
  /** URL search param this box writes. Defaults to "q". */
  param?: string;
  placeholder: string;
  /** Accessible name, e.g. "Buscar proyectos". */
  label: string;
  className?: string;
}

// How long to wait after the last keystroke before searching.
const DEBOUNCE_MS = 300;

// A search box that writes its text to the URL, so the server page filters
// the list and the search can be shared as a link.
export const SearchInput: FC<Props> = ({
  param = "q",
  placeholder,
  label,
  className,
}) => {
  const { value, setValue, isPending } = useSearchParam(param);
  const [text, setText] = useState(value ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Follow the URL when it changes elsewhere (back button, "Limpiar"…), but
  // not while a keystroke is still waiting to be searched: that text is newer
  // than whatever the URL says.
  useEffect(() => {
    if (timer.current === undefined) setText(value ?? "");
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (next: string) => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const query = next.trim();
    if (query !== (value ?? "")) setValue(query || null);
  };

  return (
    <div className={cn("relative w-full max-w-sm", className)}>
      <Search
        size={16}
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-light transition-opacity",
          isPending && "animate-pulse",
        )}
      />
      <input
        type="search"
        value={text}
        aria-label={label}
        placeholder={placeholder}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(next), DEBOUNCE_MS);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") search(text);
        }}
        className="h-9 w-full rounded-full border border-primary-light/50 bg-primary/10 pl-10 pr-9 text-sm text-white transition-colors placeholder:text-white/40 hover:border-primary-light focus:border-primary-light focus:bg-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-search-cancel-button]:hidden"
      />
      {text ? (
        <button
          type="button"
          aria-label="Borrar búsqueda"
          onClick={() => {
            setText("");
            search("");
          }}
          className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X size={14} aria-hidden />
        </button>
      ) : null}
    </div>
  );
};
