"use client";

import { CalendarDays } from "lucide-react";
import Image from "next/image";
import { FC } from "react";

import { useImageFailed } from "@/lib/use-image-failed";
import { CMS_URL, cn, getSmallestImageNotThumbnail } from "@/lib/utils";
import { Media } from "@/models/media";

interface Props {
  image: Media;
  sizes?: string;
  unoptimized?: boolean;
  /** For the image either way, e.g. a hover zoom. */
  className?: string;
  /** Room around a logo, which is shown whole instead of filling the frame. */
  logoClassName?: string;
}

// An event's main image, filling its (positioned) parent. Logos (PNG/SVG,
// often transparent) are shown whole; photos fill the frame. When the file is
// missing, a calendar icon takes its place instead of a broken image.
export const EventCover: FC<Props> = ({
  image,
  sizes,
  unoptimized,
  className,
  logoClassName,
}) => {
  const { failed, onError, ref } = useImageFailed();

  if (failed) {
    return (
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center text-primary-light/40"
      >
        <CalendarDays className="size-1/4 max-h-12 max-w-12" />
      </span>
    );
  }

  const isLogo = /png|svg/.test(image.mimeType);

  return (
    <Image
      ref={ref}
      src={`${CMS_URL}${getSmallestImageNotThumbnail(image).url}`}
      alt={image.alt}
      fill
      sizes={sizes}
      unoptimized={unoptimized}
      loading="lazy"
      onError={onError}
      className={cn(
        isLogo ? cn("object-contain", logoClassName) : "object-cover",
        className,
      )}
    />
  );
};
