"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import Image from "next/image";
import Link from "next/link";
import { FC, useEffect, useState } from "react";

import { CMS_URL } from "@/lib/utils";
import { PopulatedMember } from "@/models/members";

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

// The site's own accent colors (same family as the `gradient-border` utility).
const ACCENT_COLORS = [
  "#7145D6",
  "#9870F4",
  "#FF9E45",
  "#00C792",
  "#33C3EF",
  "#F0A1E8",
];

// Picked from the member id so each member keeps the same pair on every
// load, and the server and the browser always agree.
const getAccentPair = (id: number) => {
  const n = ACCENT_COLORS.length;
  const first = id % n;
  const second = (first + 1 + ((id * 7) % (n - 1))) % n;
  return [ACCENT_COLORS[first], ACCENT_COLORS[second]];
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
      `Desde ${format(new Date(member.fecha_entrada), "LLL yyyy", { locale: es })}`,
    );
  }

  if (member.proyectos.totalDocs > 0) {
    parts.push(plural(member.proyectos.totalDocs, "proyecto"));
  } else if (member.eventos.totalDocs > 0) {
    parts.push(plural(member.eventos.totalDocs, "evento"));
  }

  return parts.join(" · ");
};

interface MemberCardProps {
  member: PopulatedMember;
}

export const MemberCard: FC<MemberCardProps> = ({ member }) => {
  const isNew = useIsNewMember(member.fecha_entrada);
  const photoUrl =
    member.foto.sizes?.medium?.url ??
    member.foto.sizes?.small?.url ??
    member.foto.url;
  const meta = getMetaLabel(member);
  const [color1, color2] = getAccentPair(member.id);
  const gradient = `linear-gradient(235deg, ${color1}, hsl(var(--surface)) 50%, ${color2})`;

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
          <Image
            src={`${CMS_URL}${photoUrl}`}
            alt={member.foto.alt}
            fill
            unoptimized
            className="object-cover object-[50%_30%] transition-transform duration-300 group-hover:scale-105"
          />
          {isNew ? (
            <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-white">
              Nuevo
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-0.5 p-3 md:p-4">
          <h3 className="line-clamp-2 text-base font-bold leading-tight text-white md:text-lg">
            {member.short_name}
          </h3>
          <p className="text-sm text-white/60">
            {getPositionLabel(member.cargo)}
          </p>
          {meta ? (
            <p className="mt-auto pt-2 text-xs text-white/45">{meta}</p>
          ) : null}
        </div>
      </div>
    </Link>
  );
};
