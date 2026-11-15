import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  Cake,
  CalendarCheck2,
  CalendarDays,
  Download,
  ExternalLink,
  SquareCode,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { DotOrbit } from "@/components/decorations/dot-orbit";
import { RocketTrail } from "@/components/decorations/rocket-trail";
import { Button } from "@/components/ui/button";
import { accentGradient } from "@/constants/accent-colors";
import { hasText } from "@/lib/text";
import { CMS_URL, cn } from "@/lib/utils";
import { PopulatedMember } from "@/models/members";

import { getPositionName, StatusChip } from "./member-status";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

interface Props {
  member: PopulatedMember;
}

export const ProfileHero: FC<Props> = ({ member }) => {
  const position = getPositionName(member.cargo);
  const tagline = hasText(member.subtitle)
    ? member.subtitle
    : `${position ?? "Miembro"} del CSI PRO`;
  const photo =
    member.foto.sizes?.large?.url ??
    member.foto.sizes?.medium?.url ??
    member.foto.url;

  // At most three chips, so they sit on one row: projects and events share
  // a single chip instead of taking one each.
  const projects = member.proyectos.totalDocs;
  const events = member.eventos.totalDocs;
  const activity = [
    projects > 0 && plural(projects, "proyecto"),
    events > 0 && plural(events, "evento"),
  ].filter(Boolean) as Array<string>;

  const facts = [
    member.fecha_entrada && {
      icon: CalendarDays,
      label: `Desde ${format(new Date(member.fecha_entrada), "LLL yyyy", { locale: es })}`,
    },
    member.fecha_nacimiento && {
      icon: Cake,
      label: format(new Date(member.fecha_nacimiento), "d 'de' MMMM", {
        locale: es,
      }),
    },
    activity.length > 0 && {
      icon: projects > 0 ? SquareCode : CalendarCheck2,
      label: activity.join(" · "),
    },
  ].filter(Boolean) as Array<{ icon: typeof Cake; label: string }>;

  const hasActions = Boolean(member.resume || member.portfolio);
  const isLongName = `${member.nombres} ${member.apellidos}`.length > 22;

  return (
    <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-8 pt-10 sm:px-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:px-12 lg:pb-16 lg:pt-20">
      {/* xl:pr-24 keeps text and chips clear of the rocket beside the photo. */}
      <div className="flex flex-col gap-6 max-lg:items-center max-lg:text-center xl:pr-24">
        <div className="flex flex-wrap items-center gap-2 max-lg:justify-center">
          {position ? (
            <Chip background>
              <ChipLabel className="text-sm">{position}</ChipLabel>
            </Chip>
          ) : null}
          <StatusChip status={member.estado} />
        </div>

        <h1
          className={cn(
            "text-balance text-4xl font-bold leading-tight md:text-5xl",
            // Long names (two names + two last names) step down a size so
            // they wrap into two tidy lines instead of three.
            isLongName ? "lg:text-[2.75rem] xl:text-5xl" : "xl:text-6xl",
          )}
        >
          {member.nombres}{" "}
          <span className="text-primary">{member.apellidos}</span>
        </h1>

        <p className="max-w-prose text-lg text-white/70 md:text-xl">
          {tagline}
        </p>

        {facts.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 max-lg:justify-center">
            {facts.map(({ icon: Icon, label }) => (
              <Chip key={label} background>
                <ChipIcon>
                  <Icon size={18} aria-hidden />
                </ChipIcon>
                <ChipLabel className="text-sm">{label}</ChipLabel>
              </Chip>
            ))}
          </div>
        ) : null}

        {hasActions || member.redes.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-2 max-lg:justify-center">
            {hasActions ? (
              <div className="flex flex-wrap gap-3 max-lg:justify-center">
                {member.resume ? (
                  <Button asChild className="gap-2 rounded-xl">
                    <Link
                      download={member.resume.name}
                      href={`/api/resume?fileUrl=${encodeURIComponent(member.resume.url)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      prefetch={false}
                    >
                      <Download size={18} aria-hidden />
                      Descargar CV
                    </Link>
                  </Button>
                ) : null}
                {member.portfolio ? (
                  <Button
                    asChild
                    variant="outline"
                    className="gap-2 rounded-xl border border-primary-light/50 bg-primary/10 font-medium text-primary-light hover:border-primary-light hover:bg-primary/20 hover:text-white"
                  >
                    <Link
                      href={member.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Portafolio
                      <ExternalLink size={16} aria-hidden />
                    </Link>
                  </Button>
                ) : null}
              </div>
            ) : null}

            {member.redes.length > 0 ? (
              <div className="-mx-2 flex items-center">
                {member.redes.map((social) => (
                  <Link
                    key={social.id}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.red.nombre}
                    className="p-2 opacity-80 transition-opacity hover:opacity-100"
                  >
                    <Image
                      src={`${CMS_URL}${social.red.logo_monocromatico.url}`}
                      alt=""
                      width={24}
                      height={24}
                      className="size-5 object-contain"
                    />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
        <RocketTrail className="absolute -left-40 top-[34%] hidden xl:block" />
        <div className="-rotate-2 transition-transform duration-300 hover:rotate-0">
          <div className="relative motion-safe:animate-floating">
            <DotOrbit className="hidden sm:block" />
            <div
              className="rounded-2xl p-0.5 shadow-[0_16px_48px_-16px_hsl(var(--primary))]"
              style={{ background: accentGradient(member.id) }}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-surface">
                <Image
                  src={`${CMS_URL}${photo}`}
                  alt={
                    member.foto.alt || `${member.nombres} ${member.apellidos}`
                  }
                  fill
                  unoptimized
                  priority
                  className="object-cover object-[50%_30%]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
