"use client";

import { Check, Copy } from "lucide-react";
import { FC, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface Props {
  value: string;
  /** What is being copied, for screen readers ("correo", "enlace"…). */
  label: string;
  /** "icon" shows only the icon until it's used, then "Copiado". */
  variant?: "default" | "icon";
  /** Button text before copying. Defaults to "Copiar". */
  text?: string;
  className?: string;
}

// Copies a value to the clipboard and briefly confirms it.
export const CopyButton: FC<Props> = ({
  value,
  label,
  variant = "default",
  text = "Copiar",
  className,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); the value
      // is still visible and selectable next to the button.
    }
  };

  const isIcon = variant === "icon";

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copiado` : `Copiar ${label}`}
      title={copied ? undefined : `Copiar ${label}`}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-lg text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light",
        isIcon
          ? "p-1.5 text-white/45 hover:bg-white/10 hover:text-white"
          : "border border-white/15 bg-white/5 px-2.5 py-1 text-white hover:border-white/30 hover:bg-white/10",
        copied && "text-[#00C792] hover:text-[#00C792]",
        className,
      )}
    >
      {copied ? (
        <Check size={14} aria-hidden />
      ) : (
        <Copy size={14} aria-hidden />
      )}
      {!isIcon || copied ? (
        <span aria-live="polite">{copied ? "Copiado" : text}</span>
      ) : null}
    </button>
  );
};
