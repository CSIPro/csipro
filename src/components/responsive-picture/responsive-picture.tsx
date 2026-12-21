import Image from "next/image";
import { FC } from "react";

import { cn } from "@/lib/utils";

interface Props {
  /**
   * Folder under /public that holds the generated sizes, e.g. "/nosotros/everyone".
   * It must contain `<name>.webp` plus `<name>-small|medium|large.webp`.
   */
  path?: string;
  name: string;
  /**
   * A ready-made image URL (e.g. from the CMS), used instead of the
   * pre-generated sizes under `path`.
   */
  src?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  /** Called when the image can't be loaded, e.g. its file was deleted. */
  onError?: () => void;
}

// Serves the right pre-generated WebP size for the viewport instead of
// repeating a <picture> with several <source> tags by hand on every page.
export const ResponsivePicture: FC<Props> = ({
  path,
  name,
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  onError,
}) => {
  if (src || !path) {
    return (
      <Image
        src={src ?? ""}
        alt={alt}
        width={width}
        height={height}
        unoptimized
        className={cn("size-full object-cover", className)}
        loading={priority ? "eager" : "lazy"}
        onError={onError}
      />
    );
  }

  const base = `${path}/${name}`;

  return (
    <picture>
      <source
        srcSet={`${base}-large.webp`}
        media="(min-width: 1800px)"
        type="image/webp"
      />
      <source
        srcSet={`${base}-medium.webp`}
        media="(min-width: 1000px)"
        type="image/webp"
      />
      <source srcSet={`${base}-small.webp`} type="image/webp" />
      <Image
        src={`${base}.webp`}
        alt={alt}
        width={width}
        height={height}
        className={cn("size-full object-cover", className)}
        loading={priority ? "eager" : "lazy"}
        onError={onError}
      />
    </picture>
  );
};
