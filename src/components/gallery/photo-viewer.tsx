"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { FC, useCallback } from "react";

import { CMS_URL } from "@/lib/utils";
import { Media } from "@/models/media";

// The URL of the first available size, from the order given.
export const pickImageUrl = (
  image: Media,
  order: Array<"small" | "medium" | "large">,
) => {
  for (const size of order) {
    const url = image.sizes?.[size]?.url;
    if (url) return `${CMS_URL}${url}`;
  }
  return `${CMS_URL}${image.url}`;
};

interface Props {
  images: Array<Media>;
  /** Name of what the photos are of, for the viewer's accessible title. */
  name: string;
  /** Index of the photo on screen, or null while the viewer is closed. */
  open: number | null;
  onOpenChange: (index: number | null) => void;
}

// A full-screen viewer to go through a set of photos, with arrows and keys.
export const PhotoViewer: FC<Props> = ({
  images,
  name,
  open,
  onOpenChange,
}) => {
  const step = useCallback(
    (delta: number) => {
      if (open === null) return;
      onOpenChange((open + delta + images.length) % images.length);
    },
    [images.length, onOpenChange, open],
  );

  const current = open === null ? null : images[open];

  return (
    <Dialog.Root
      open={open !== null}
      onOpenChange={(isOpen) => !isOpen && onOpenChange(null)}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4 focus:outline-none md:p-10"
        >
          <Dialog.Title className="sr-only">Galería de {name}</Dialog.Title>
          <Dialog.Description className="sr-only">
            Usa las flechas para pasar entre las fotos.
          </Dialog.Description>

          {current ? (
            <div className="relative h-[70vh] w-full max-w-6xl">
              <Image
                key={current.id}
                src={pickImageUrl(current, ["large", "medium"])}
                alt={current.alt}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          ) : null}

          {images.length > 1 ? (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Foto anterior"
                className="flex size-10 items-center justify-center rounded-full border border-primary-light/40 bg-surface text-primary-light transition-colors hover:border-primary-light hover:text-white"
              >
                <ChevronLeft size={20} aria-hidden />
              </button>
              <span className="min-w-14 text-center text-sm tabular-nums text-white/60">
                {(open ?? 0) + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Foto siguiente"
                className="flex size-10 items-center justify-center rounded-full border border-primary-light/40 bg-surface text-primary-light transition-colors hover:border-primary-light hover:text-white"
              >
                <ChevronRight size={20} aria-hidden />
              </button>
            </div>
          ) : null}

          <Dialog.Close
            aria-label="Cerrar"
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-primary-light/40 bg-surface text-white/80 transition-colors hover:border-primary-light hover:text-white md:right-8 md:top-8"
          >
            <X size={20} aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
