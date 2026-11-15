"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { FC, useCallback, useState } from "react";

import { CMS_URL, cn } from "@/lib/utils";
import { Media } from "@/models/media";

// The URL of the first available size, from the order given.
const pick = (image: Media, order: Array<"small" | "medium" | "large">) => {
  for (const size of order) {
    const url = image.sizes?.[size]?.url;
    if (url) return `${CMS_URL}${url}`;
  }
  return `${CMS_URL}${image.url}`;
};

// How many tiles the mosaic shows, and in how many columns, by photo count.
// Photos past the last tile are reached from the viewer ("+N").
const getLayout = (count: number) => {
  if (count >= 5) return { tiles: 5, columns: "md:grid-cols-4" };
  if (count >= 3) return { tiles: 3, columns: "md:grid-cols-3" };
  return { tiles: count, columns: count === 2 ? "md:grid-cols-2" : "" };
};

interface Props {
  images: Array<Media>;
  /** Project name, for the viewer's accessible title. */
  name: string;
}

// A mosaic of the project's photos: the first one large, the rest small
// beside it. Any photo opens a viewer to go through all of them.
export const ProjectGallery: FC<Props> = ({ images, name }) => {
  const [open, setOpen] = useState<number | null>(null);
  const { tiles, columns } = getLayout(images.length);
  const hidden = images.length - tiles;
  const isMosaic = tiles >= 3;

  const step = useCallback(
    (delta: number) =>
      setOpen((index) =>
        index === null
          ? index
          : (index + delta + images.length) % images.length,
      ),
    [images.length],
  );

  const current = open === null ? null : images[open];

  return (
    <>
      <ul
        className={cn(
          "grid grid-cols-2 gap-2 md:gap-3",
          columns,
          isMosaic && "md:h-[26rem] md:grid-rows-2 lg:h-[30rem]",
          tiles === 1 && "grid-cols-1",
        )}
      >
        {images.slice(0, tiles).map((image, index) => {
          const isFirst = index === 0;
          const isLast = index === tiles - 1 && hidden > 0;

          return (
            <li
              key={image.id}
              className={cn(
                "aspect-[4/3] md:aspect-auto",
                isFirst && "col-span-2 aspect-[16/10]",
                isFirst && isMosaic && "md:row-span-2",
                // Without a mosaic, the row's height comes from the ratio.
                !isMosaic && "md:aspect-[4/3]",
                tiles === 2 && "col-span-1 aspect-[4/3]",
              )}
            >
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={
                  isLast
                    ? `Ver las ${images.length} fotos`
                    : `Ver foto ${index + 1} de ${images.length}`
                }
                className="group relative block size-full overflow-hidden rounded-xl border border-primary-light/35 bg-surface transition-colors hover:border-primary-light/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                <Image
                  src={pick(image, isFirst ? ["large", "medium"] : ["medium"])}
                  alt={image.alt}
                  fill
                  unoptimized
                  sizes={isFirst ? "(min-width: 768px) 50vw, 100vw" : "25vw"}
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {isLast ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-background/65 text-2xl font-semibold text-white transition-colors group-hover:bg-background/55">
                    +{hidden + 1}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      <Dialog.Root
        open={open !== null}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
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
                  src={pick(current, ["large", "medium"])}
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
    </>
  );
};
