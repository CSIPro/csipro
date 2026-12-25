"use client";

import { es } from "date-fns/locale";
import Image from "next/image";
import Link from "next/link";
import { FC, useEffect, useState } from "react";

import { accentGradient } from "@/constants/accent-colors";
import { formatLab } from "@/lib/dates";
import { initials } from "@/lib/text";
import { getLeadership } from "@/lib/trayectoria";
import { useImageFailed } from "@/lib/use-image-failed";
import { CMS_URL } from "@/lib/utils";
import { PopulatedMember } from "@/models/members";

import { LeadershipBadge } from "./leadership-badge";

const NEW_MEMBER_MONTHS = 3;

// Computed after mount so the server-rendered HTML and the first client
// render always agree, whatever day the page was cached on.
const useIsNewMember = (entryDate: string | null) => {
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (!entryDate) return;

    const entry = new Date(entryDate);
    const now = new Date();
    const months =
      (now.getFullYear() - entry.getFullYear()) * 12 +
      (now.getMonth() - entry.getMonth());

    setIsNew(months < NEW_MEMBER_MONTHS);
  }, [entryDate]);

  return isNew;
};

const getPositionLabel = (cargo: PopulatedMember["cargo"]) => {
  if (!cargo) return "Miembro";
  if (typeof cargo === "string") return cargo;
  return cargo.nombre;
};

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

const getMetaLabel = (member: PopulatedMember) => {
  const parts: string[] = [];

  if (member.fecha_entrada) {
    parts.push(
      `Desde ${formatLab(new Date(member.fecha_entrada), "LLL yyyy", { locale: es })}`,
    );
  }

  if (member.proyectos.totalDocs > 0) {
    parts.push(plural(member.proyectos.totalDocs, "proyecto"));
  } else if (member.eventos.totalDocs > 0) {
    parts.push(plural(member.eventos.totalDocs, "evento"));
  }

  return parts.join(" · ");
};

// The member's photo, or their initials when the file is missing.
const MemberPhoto: FC<{ member: PopulatedMember }> = ({ member }) => {
  const { failed, onError, ref } = useImageFailed();
  const url =
    member.foto.sizes?.medium?.url ??
    member.foto.sizes?.small?.url ??
    member.foto.url;

  return failed ? (
    <span
      aria-hidden
      className="flex size-full items-center justify-center text-4xl font-bold text-primary-light/60 md:text-5xl"
    >
      {initials(member.short_name)}
    </span>
  ) : (
    <Image
      ref={ref}
      src={`${CMS_URL}${url}`}
      alt={member.foto.alt}
      fill
      unoptimized
      onError={onError}
      className="object-cover object-[50%_30%] transition-transform duration-300 group-hover:scale-105"
    />
  );
};

interface MemberCardProps {
  member: PopulatedMember;
}

export const MemberCard: FC<MemberCardProps> = ({ member }) => {
  const isNew = useIsNewMember(member.fecha_entrada);
  const position = getPositionLabel(member.cargo);
  const meta = getMetaLabel(member);
  const leadership = getLeadership(member);
  const gradient = accentGradient(member.id);

  return (
    <Link
      href={`/miembros/${member.slug}`}
      className="group relative isolate block h-full rounded-xl p-0.5 transition duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* Soft colored glow behind the card */}
      <span
        aria-hidden
        className="absolute inset-0 -z-20 rounded-xl opacity-50 blur-2xl transition-opacity duration-300 group-hover:opacity-90"
        style={{ background: gradient }}
      />
      {/* 2px gradient border */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 rounded-xl"
        style={{ background: gradient }}
      />
      <div className="flex h-full flex-col overflow-hidden rounded-[10px] bg-surface">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-white/5">
          <MemberPhoto member={member} />
          {isNew ? (
            <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-white">
              Nuevo
            </span>
          ) : null}
          {leadership ? <LeadershipBadge leadership={leadership} /> : null}
        </div>

        <div className="flex flex-1 flex-col gap-0.5 p-3 md:p-4">
          {/* Smaller on the narrowest phones, where a name like "Christopher"
              is wider than the card. */}
          <h3
            title={member.short_name}
            className="line-clamp-2 break-words text-sm font-bold leading-tight text-white min-[360px]:text-base md:text-lg"
          >
            {member.short_name}
          </h3>
          <p
            title={position}
            className="line-clamp-2 break-words text-xs text-white/60 min-[360px]:text-sm"
          >
            {position}
          </p>
          {meta ? (
            <p className="mt-auto pt-2 text-xs text-white/45">{meta}</p>
          ) : null}
        </div>
      </div>
    </Link>
  );
};
