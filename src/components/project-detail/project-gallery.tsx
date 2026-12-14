"use client";

import Image from "next/image";
import { FC, useState } from "react";

import { PhotoViewer, pickImageUrl } from "@/components/gallery/photo-viewer";
import { cn } from "@/lib/utils";
import { Media } from "@/models/media";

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
                  src={pickImageUrl(
                    image,
                    isFirst ? ["large", "medium"] : ["medium"],
                  )}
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

      <PhotoViewer
        images={images}
        name={name}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
};
