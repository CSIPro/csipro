"use client";

import Image from "next/image";
import { FC, useState } from "react";

import { PhotoViewer, pickImageUrl } from "@/components/gallery/photo-viewer";
import { cn } from "@/lib/utils";
import { Media } from "@/models/media";

// Each print sits at its own slight angle, like photos laid on a table.
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

// Two full rows on desktop (three on tablets). Past that, the last print
// says how many more there are and the viewer shows the rest.
const MAX_PRINTS = 6;

interface Props {
  images: Array<Media>;
  /** Event name, for the viewer's accessible title. */
  name: string;
}

// The event's photos as instant prints: a row to swipe on phones, a loose
// grid from tablets on. Any print opens the viewer.
export const EventMemories: FC<Props> = ({ images, name }) => {
  const [open, setOpen] = useState<number | null>(null);
  const prints = images.slice(0, MAX_PRINTS);
  // Photos the grid doesn't show, counting the one under the "+N".
  const more = images.length - (MAX_PRINTS - 1);

  return (
    <>
      <ul className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 pt-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {prints.map((image, index) => {
          const isMore = images.length > MAX_PRINTS && index === MAX_PRINTS - 1;

          return (
            <li
              key={image.id}
              className="w-[75%] shrink-0 snap-center sm:w-auto"
            >
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={
                  isMore
                    ? `Ver ${more} fotos más (${images.length} en total)`
                    : `Ver foto ${index + 1} de ${images.length}`
                }
                className={cn(
                  "group block w-full rounded-sm bg-[#f4f1ea] p-2.5 pb-10 text-left shadow-lg shadow-black/40 transition-transform duration-300 hover:rotate-0 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light sm:p-3 sm:pb-12",
                  TILTS[index % TILTS.length],
                )}
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-neutral-300">
                  <Image
                    src={pickImageUrl(image, ["medium", "large"])}
                    alt={image.alt}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 75vw"
                    className="object-cover"
                  />
                  {isMore ? (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/60 text-white transition-colors group-hover:bg-black/50">
                      <span className="text-4xl font-semibold leading-none">
                        +{more}
                      </span>
                      <span className="text-sm text-white/80">fotos</span>
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <PhotoViewer
        images={images}
        name={name}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
};
