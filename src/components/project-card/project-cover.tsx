"use client";

import Image from "next/image";
import { FC } from "react";

import { useImageFailed } from "@/lib/use-image-failed";
import { CMS_URL, cn } from "@/lib/utils";
import { ProjectType } from "@/models/projects";

import { PROJECT_TYPE_ICONS } from "./project-type-icons";

interface Props {
  /** Path on the CMS, e.g. a size's url. */
  url: string;
  alt: string;
  /** The project's kind, whose icon takes the image's place if it's missing. */
  type: ProjectType;
  sizes?: string;
  className?: string;
}

// A project's cover, filling its (positioned) parent. When the file is
// missing, the icon for the kind of app takes its place instead of an empty
// box.
export const ProjectCover: FC<Props> = ({
  url,
  alt,
  type,
  sizes,
  className,
}) => {
  const { failed, onError, ref } = useImageFailed();

  if (failed) {
    const Icon = PROJECT_TYPE_ICONS[type];
    return (
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center text-primary-light/40"
      >
        <Icon className="size-1/4 max-h-12 max-w-12" />
      </span>
    );
  }

  return (
    <Image
      ref={ref}
      src={`${CMS_URL}${url}`}
      alt={alt}
      fill
      sizes={sizes}
      loading="lazy"
      onError={onError}
      className={cn("object-cover", className)}
    />
  );
};
