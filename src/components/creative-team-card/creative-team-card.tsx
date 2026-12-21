"use client";

import { cva, VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FC, ReactNode, useState } from "react";

import { ResponsivePicture } from "@/components/responsive-picture/responsive-picture";
import { useMemberByName } from "@/hooks/use-members";
import { initials, splitPeriod } from "@/lib/text";
import { cn } from "@/lib/utils";

// The studio background behind each cut-out photo.
const photoBackground = cva("", {
  variants: {
    variant: {
      default: "bg-[linear-gradient(45deg,_#493772,_#252030,_#0D0D0D)]",
      pink: "bg-[linear-gradient(260deg,_#7B1E72,_#322436,_#0D0D0D)]",
      orange: "bg-[linear-gradient(135deg,_#FF9E45,_#74583D,_#141312)]",
      cyan: "bg-[linear-gradient(30deg,_#33C3EF,_#30525C,_#0D0D0D)]",
      lightPurple: "bg-[linear-gradient(40deg,_#A582F4,_#3B3548,_#0D0D0D)]",
      red: "bg-[linear-gradient(135deg,_#AA2F27,_#2F1B19,_#0B0000)]",
      green: "bg-[linear-gradient(320deg,_#0ACA97,_#18745C,_#0D0D0D)]",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface CreativeTeamMember
  extends VariantProps<typeof photoBackground> {
  name: string;
  /** Shown when there's no photo. Taken from the name when missing. */
  initials?: string;
  /** The member's profile, when it's already known (from the CMS). */
  slug?: string;
  /** Name used to look up the profile in the CMS when there's no slug. */
  shortName?: string;
  /** Position and period, e.g. "Presidenta 2023–2025". */
  period: string;
  /** What they did, e.g. ["Diseño UX/UI", "Full Stack"]. */
  specialties: Array<string>;
  /** Folder and file name under /public/creative-team, for local photos. */
  fileName?: string;
  /** Photo URL, for photos from the CMS. */
  photoUrl?: string;
  alt: string;
  /**
   * Per-photo framing so every face sits at a similar size and height:
   * zoom (1 = fit), and x/y shifts in % of the frame.
   */
  framing?: { zoom?: number; x?: number; y?: number };
}

// The whole card links to the member's profile once it's found in the CMS.
const CardShell: FC<{ slug?: string; children: ReactNode }> = ({
  slug,
  children,
}) => {
  const className =
    "group flex h-full flex-col overflow-hidden rounded-2xl border border-primary-light/35 bg-surface/80 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return slug ? (
    <Link
      href={`/miembros/${slug}`}
      className={cn(
        className,
        "hover:-translate-y-1 hover:border-primary-light/75",
      )}
    >
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
};

export const CreativeTeamCard: FC<{ member: CreativeTeamMember }> = ({
  member,
}) => {
  // Look the profile up by name only for the hand-written list.
  const profile = useMemberByName(member.shortName ?? "", !member.slug);
  const slug = member.slug ?? profile.data?.slug;
  const { position, years } = splitPeriod(member.period);
  // A photo whose file is gone shows the initials instead.
  const [photoFailed, setPhotoFailed] = useState(false);
  const hasPhoto = Boolean(member.fileName || member.photoUrl) && !photoFailed;

  return (
    <CardShell slug={slug}>
      <div
        className={cn(
          "relative aspect-[4/5] overflow-hidden",
          photoBackground({ variant: member.variant }),
        )}
      >
        {/* Outer layer: hover zoom. Inner layer: this photo's framing. */}
        <div className="size-full transition-transform duration-300 group-hover:scale-105">
          <div
            className="size-full"
            style={{
              transform: `translate(${member.framing?.x ?? 0}%, ${member.framing?.y ?? 0}%) scale(${member.framing?.zoom ?? 1})`,
              transformOrigin: "50% 0%",
            }}
          >
            {hasPhoto ? (
              <ResponsivePicture
                path={
                  member.fileName
                    ? `/creative-team/${member.fileName}`
                    : undefined
                }
                name={member.fileName ?? member.name}
                src={member.photoUrl}
                alt={member.alt}
                width={400}
                height={500}
                className="object-[50%_0%]"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              // No photo, or it can't be loaded: the member's initials.
              <span
                aria-hidden
                className="flex size-full items-center justify-center text-5xl font-bold text-white/80"
              >
                {member.initials ?? initials(member.name)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4 md:p-5">
        <div className="flex flex-col gap-1">
          {position ? (
            <p className="text-xs font-medium text-primary-light [overflow-wrap:anywhere] md:text-sm">
              {position}
            </p>
          ) : null}
          {/* The name is how people find someone, so it wraps in full. */}
          <h3 className="text-base font-semibold leading-tight text-white [overflow-wrap:anywhere] md:text-lg md:leading-tight">
            {member.name}
          </h3>
        </div>
        {years ? (
          <p className="text-xs tabular-nums text-white/60 md:text-sm">
            {years}
          </p>
        ) : null}
        {member.specialties.length > 0 ? (
          <p className="text-xs leading-snug text-white/55 [overflow-wrap:anywhere] md:text-sm">
            {member.specialties.join(" · ")}
          </p>
        ) : null}
        <span
          className={cn(
            "mt-auto flex items-center gap-1.5 pt-2 text-sm",
            slug ? "text-primary-light" : "text-white/35",
          )}
        >
          {slug ? (
            <>
              Ver portafolio
              <ArrowRight
                size={16}
                aria-hidden
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          ) : profile.isLoading ? (
            "Cargando…"
          ) : (
            "Portafolio no disponible"
          )}
        </span>
      </div>
    </CardShell>
  );
};
