import { FC } from "react";

import { accentGradient } from "@/constants/accent-colors";
import { cn } from "@/lib/utils";

import { ResponsivePicture } from "../responsive-picture/responsive-picture";

export interface CollagePhoto {
  path: string;
  name: string;
  alt: string;
  width: number;
  height: number;
  orientation: "portrait" | "landscape";
  className?: string;
}

// A slight tilt and an offset float timing per photo, so the collage feels
// hand-placed but every photo still shares the same size, gap and frame.
const TILTS = ["-rotate-2", "rotate-2", "rotate-1", "-rotate-1"];
const FLOAT_DELAYS = [
  "[animation-delay:0s]",
  "[animation-delay:-1.3s]",
  "[animation-delay:-2.6s]",
  "[animation-delay:-3.9s]",
];

interface PhotoFrameProps {
  photo: CollagePhoto;
  /** Picks the border colors, so each photo keeps its own pair. */
  seed: number;
  /** Sizing for the photo area, e.g. an aspect ratio or a fixed width/height. */
  className?: string;
  priority?: boolean;
}

// The 2px gradient frame shared by the collage, the mobile marquee and (in
// spirit) the member cards.
export const PhotoFrame: FC<PhotoFrameProps> = ({
  photo,
  seed,
  className,
  priority = false,
}) => {
  const { orientation, className: imageClassName, ...picture } = photo;

  return (
    <div
      className="rounded-2xl p-0.5 shadow-[0_12px_40px_-14px_hsl(var(--primary))]"
      style={{ background: accentGradient(seed) }}
    >
      <div
        className={cn(
          "overflow-hidden rounded-[14px] bg-surface",
          orientation === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]",
          className,
        )}
      >
        <ResponsivePicture
          {...picture}
          className={imageClassName}
          priority={priority}
        />
      </div>
    </div>
  );
};

interface Props {
  photos: Array<CollagePhoto>;
  className?: string;
}

export const PhotoCollage: FC<Props> = ({ photos, className }) => {
  // Two staggered columns: even photos on the left, odd ones on the right.
  const columns = [
    photos.filter((_, index) => index % 2 === 0),
    photos.filter((_, index) => index % 2 === 1),
  ];

  return (
    <div className={cn("flex items-start justify-center gap-5", className)}>
      {columns.map((column, columnIndex) => (
        <div
          key={columnIndex}
          className={cn(
            "flex w-1/2 max-w-64 flex-col gap-5",
            columnIndex === 1 && "pt-16",
          )}
        >
          {column.map((photo) => {
            const index = photos.indexOf(photo);

            return (
              <div
                key={photo.name}
                className={cn(
                  "relative transition-transform duration-300 hover:z-10 hover:rotate-0 hover:scale-105",
                  TILTS[index % TILTS.length],
                )}
              >
                <div
                  className={cn(
                    "motion-safe:animate-floating",
                    FLOAT_DELAYS[index % FLOAT_DELAYS.length],
                  )}
                >
                  <PhotoFrame photo={photo} seed={index + 1} priority />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
