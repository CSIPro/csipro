"use client";

import Image from "next/image";
import Link from "next/link";
import { FC, useEffect, useRef, useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { initials } from "@/lib/text";
import { CMS_URL } from "@/lib/utils";
import { Member } from "@/models/members";

// How many faces a card shows before folding the rest into "+N".
const MAX_AVATARS = 4;

// A member's photo, or their initials when the photo is missing or fails to
// load.
const Avatar: FC<{ member: Member }> = ({ member }) => {
  const [failed, setFailed] = useState(false);
  const image = useRef<HTMLImageElement>(null);

  // A photo that failed before React hydrated never fires onError.
  useEffect(() => {
    const element = image.current;
    if (element?.complete && element.naturalWidth === 0) setFailed(true);
  }, []);
  const photo = member.foto.sizes?.thumbnail?.url ?? member.foto.url;

  return failed ? (
    <span
      aria-hidden
      className="flex size-full items-center justify-center bg-primary/60 text-[11px] font-semibold text-white"
    >
      {initials(member.short_name)}
    </span>
  ) : (
    <Image
      ref={image}
      src={`${CMS_URL}${photo}`}
      alt=""
      width={32}
      height={32}
      className="size-full object-cover"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

interface Props {
  members: Array<Member>;
  /** What the group is, for screen readers, e.g. "3 integrantes". */
  label: string;
}

// Overlapping faces at the foot of a card, each opening that member's
// profile. Sits above the card's stretched link so the faces stay clickable.
export const AvatarStack: FC<Props> = ({ members, label }) => {
  const shown = members.slice(0, MAX_AVATARS);
  const hidden = members.length - shown.length;

  return (
    <ul className="relative z-10 flex min-h-8 shrink-0 pl-2" aria-label={label}>
      {shown.map((member) => (
        <li key={member.id} className="-ml-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href={`/miembros/${member.slug}`}
                aria-label={member.short_name}
                className="block size-8 overflow-hidden rounded-full ring-2 ring-surface transition-transform hover:-translate-y-0.5"
              >
                <Avatar member={member} />
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              <p>{member.short_name}</p>
            </TooltipContent>
          </Tooltip>
        </li>
      ))}
      {hidden > 0 ? (
        <li className="-ml-2 flex size-8 items-center justify-center rounded-full bg-primary text-xs font-medium text-white ring-2 ring-surface">
          +{hidden}
        </li>
      ) : null}
    </ul>
  );
};
