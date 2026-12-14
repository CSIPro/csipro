import { es } from "date-fns/locale";
import {
  ArrowRight,
  CalendarDays,
  Globe,
  LucideIcon,
  Monitor,
  Smartphone,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";

import { ProjectStatusChip } from "@/components/project-detail/project-hero";
import { CsiproLogo } from "@/components/socials/logos/csipro-logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatLab } from "@/lib/dates";
import { CMS_URL, cn, getSmallestImageNotThumbnail } from "@/lib/utils";
import { PopulatedProject, ProjectType } from "@/models/projects";

const TYPE_ICONS: Record<ProjectType, LucideIcon> = {
  "Aplicación Web": Globe,
  "Aplicación Móvil": Smartphone,
  "Aplicación de Escritorio": Monitor,
};

// How many faces the footer shows before folding the rest into "+N".
const MAX_AVATARS = 4;

const monthYear = (date: string) =>
  formatLab(new Date(date), "LLL yyyy", { locale: es });

// "Aplicación Web" → "Aplicación web"
const sentenceCase = (text: string) =>
  text.charAt(0) + text.slice(1).toLowerCase();

// The card used in the projects list: image on top with the status, the
// project's logo, name and subtitle, then when and what kind of app it is.
// The whole card opens the project; each face opens that member's profile.
export const ProjectListCard: FC<{ project: PopulatedProject }> = ({
  project,
}) => {
  // Covers are mostly square, so a medium size keeps them sharp in the card.
  const cover = project.imagen_principal;
  const imageUrl =
    cover.sizes?.medium?.url ??
    getSmallestImageNotThumbnail(cover).url ??
    cover.url;
  const isTall = cover.height > cover.width * 1.2;
  const logo = project.logo
    ? (getSmallestImageNotThumbnail(project.logo) ?? project.logo)
    : null;
  const TypeIcon = TYPE_ICONS[project.tipo_sistema];
  const period = project.fecha_termino
    ? `${monthYear(project.fecha_inicio)} – ${monthYear(project.fecha_termino)}`
    : `Desde ${monthYear(project.fecha_inicio)}`;

  const shown = project.participantes.slice(0, MAX_AVATARS);
  const hidden = project.participantes.length - shown.length;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-primary-light/35 bg-surface/70 transition duration-200 focus-within:ring-2 focus-within:ring-primary-light hover:-translate-y-1 hover:border-primary-light/75">
      {/* The image clips itself, not the card, so the members' name
          tooltips can spill outside the card. */}
      {/* 4:3 keeps most of a square cover (phones in mockups stay whole)
          without making the card too tall. */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl bg-surface">
        <Image
          src={`${CMS_URL}${imageUrl}`}
          alt={cover.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn(
            "object-cover transition-transform duration-300 group-hover:scale-105",
            // Square covers often have the project's name at the top, so
            // they're anchored there; tall photos stay centered on people.
            isTall ? "object-center" : "object-top",
          )}
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 pb-4">
        {/* Logo and status both sit on the image's bottom edge, centered on
            it; the cover's top stays clear because many covers have their
            title there. The row needs its own layer, or the positioned image
            box would paint over it; clicks pass through to the card link. */}
        <div className="pointer-events-none relative z-10 -mt-6 flex items-center justify-between gap-3">
          <div
            className="flex size-12 items-center justify-center rounded-xl bg-primary p-1.5 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/15"
            style={{ backgroundColor: project.color ?? undefined }}
          >
            {logo ? (
              <Image
                src={`${CMS_URL}${logo.url}`}
                alt=""
                width={48}
                height={48}
                className="size-full object-contain"
              />
            ) : (
              <CsiproLogo className="size-full" />
            )}
          </div>
          <ProjectStatusChip
            status={project.estado}
            className="bg-background/90 px-2.5 py-0.5 backdrop-blur [&_span:last-child]:text-xs"
          />
        </div>

        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-white">
          {/* Stretched over the whole card, so any spot opens the project. */}
          <Link
            href={`/proyectos/${project.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {project.nombre}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-white/60">
          {project.subtitulo}
        </p>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/55">
          <span className="flex items-center gap-1.5">
            <CalendarDays
              size={14}
              aria-hidden
              className="shrink-0 text-primary-light"
            />
            {period}
          </span>
          <span aria-hidden className="text-white/25">
            ·
          </span>
          <span className="flex items-center gap-1.5">
            <TypeIcon
              size={14}
              aria-hidden
              className="shrink-0 text-primary-light"
            />
            {sentenceCase(project.tipo_sistema)}
          </span>
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-primary-light/15 pt-3">
          <ul
            className="relative z-10 flex pl-2"
            aria-label={`${project.participantes.length} integrantes`}
          >
            {shown.map(({ id, miembro }) => (
              <li key={id} className="-ml-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href={`/miembros/${miembro.slug}`}
                      aria-label={miembro.short_name}
                      className="block size-8 overflow-hidden rounded-full ring-2 ring-surface transition-transform hover:-translate-y-0.5"
                    >
                      <Image
                        src={`${CMS_URL}${miembro.foto.sizes?.thumbnail?.url ?? miembro.foto.url}`}
                        alt=""
                        width={32}
                        height={32}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{miembro.short_name}</p>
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
          <span className="flex items-center gap-1 text-sm font-medium text-primary-light">
            Ver proyecto
            <ArrowRight
              size={16}
              aria-hidden
              className="transition-transform group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </article>
  );
};
