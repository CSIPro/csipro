import { es } from "date-fns/locale";
import {
  CalendarDays,
  ExternalLink,
  Github,
  Globe,
  Layers,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CSSProperties, FC } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { CsiproLogo } from "@/components/socials/logos/csipro-logo";
import { Button } from "@/components/ui/button";
import { formatLab } from "@/lib/dates";
import { CMS_URL, cn, getSmallestImageNotThumbnail } from "@/lib/utils";
import { PopulatedProject, ProjectStatus } from "@/models/projects";

const STATUS = {
  Activo: { label: "En proceso", variant: "blue" },
  Inactivo: { label: "En pausa", variant: "orange" },
  Finalizado: { label: "Finalizado", variant: "purple" },
} as const;

export const ProjectStatusChip: FC<{
  status: ProjectStatus;
  className?: string;
}> = ({ status, className }) => {
  const { label, variant } = STATUS[status];

  return (
    <Chip variant={variant} background className={className}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      <ChipLabel className="text-sm">{label}</ChipLabel>
    </Chip>
  );
};

// The site's purple, for projects without a color of their own.
const DEFAULT_COLOR = "#7145D6";

const monthYear = (date: string) =>
  formatLab(new Date(date), "LLL yyyy", { locale: es });

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

interface Props {
  project: PopulatedProject;
}

// The project's info on the left and its main image, whole, on the right. The
// image sits on a glow of the project's color, so each project keeps its own
// look without the photo being cropped into a wide banner.
export const ProjectHero: FC<Props> = ({ project }) => {
  const image = project.imagen_principal;
  const cover = image.sizes?.large?.url ?? image.url;
  const logo = project.logo
    ? (getSmallestImageNotThumbnail(project.logo) ?? project.logo)
    : null;
  const color = project.color ?? DEFAULT_COLOR;

  const period = project.fecha_termino
    ? `${monthYear(project.fecha_inicio)} – ${monthYear(project.fecha_termino)}`
    : `Desde ${monthYear(project.fecha_inicio)}`;

  const facts = [
    { icon: CalendarDays, label: period },
    project.participantes.length > 0 && {
      icon: Users,
      label: plural(project.participantes.length, "integrante"),
    },
    // On phones the technologies section is right below, so skip it here.
    project.tecnologias.length > 0 && {
      icon: Layers,
      label: plural(project.tecnologias.length, "tecnología"),
      desktopOnly: true,
    },
  ].filter(Boolean) as Array<{
    icon: typeof Users;
    label: string;
    desktopOnly?: boolean;
  }>;

  const website = project.links.find((link) => link.type === "website");
  const repository = project.links.find((link) => link.type === "repository");

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-6 pt-6 sm:px-10 lg:px-12 lg:pb-8 lg:pt-10">
      <div
        className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-primary-light/35 bg-surface bg-[radial-gradient(90%_50%_at_50%_28%,var(--glow),transparent_75%)] md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:bg-[radial-gradient(60%_85%_at_80%_50%,var(--glow),transparent_75%)] lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]"
        style={
          {
            "--glow": `color-mix(in srgb, ${color} 60%, transparent)`,
          } as CSSProperties
        }
      >
        <div className="p-4 pb-0 sm:p-6 sm:pb-0 md:order-last md:flex md:items-center md:p-8 lg:p-10">
          <Image
            src={`${CMS_URL}${cover}`}
            alt={image.alt}
            width={1080}
            height={1080}
            priority
            sizes="(min-width: 1024px) 27rem, (min-width: 768px) 20rem, 100vw"
            className="aspect-square w-full rounded-xl object-cover shadow-[0_24px_50px_-16px_rgba(0,0,0,0.9)] ring-1 ring-white/10 md:rotate-2"
          />
        </div>

        <div className="flex flex-col gap-4 p-5 sm:p-6 md:justify-between md:gap-8 md:p-8 lg:p-10">
          <ProjectStatusChip
            status={project.estado}
            className="self-start bg-background/85"
          />

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 md:flex-col md:items-start lg:gap-5">
              <div
                className="flex size-14 shrink-0 items-center justify-center rounded-xl p-1.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/15 lg:size-20 lg:p-2"
                style={{ backgroundColor: color }}
              >
                {logo ? (
                  <Image
                    src={`${CMS_URL}${logo.url}`}
                    alt={project.logo!.alt}
                    width={80}
                    height={80}
                    className="size-full object-contain"
                  />
                ) : (
                  <CsiproLogo className="size-full" />
                )}
              </div>
              <h1 className="text-balance text-3xl font-bold leading-tight md:text-4xl lg:text-5xl">
                {project.nombre}
              </h1>
            </div>

            {project.subtitulo ? (
              <p className="-mt-1 text-sm text-white/75 md:text-lg">
                {project.subtitulo}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              {facts.map(({ icon: Icon, label, desktopOnly }) => (
                <Chip
                  key={label}
                  background
                  className={cn(desktopOnly && "hidden lg:flex")}
                >
                  <ChipIcon>
                    <Icon size={16} aria-hidden />
                  </ChipIcon>
                  <ChipLabel className="text-xs md:text-sm">{label}</ChipLabel>
                </Chip>
              ))}
            </div>

            {website || repository ? (
              <div className="mt-2 flex flex-wrap gap-3">
                {website ? (
                  <Button
                    asChild
                    className="flex-1 gap-2 rounded-xl sm:flex-none"
                  >
                    <Link
                      href={website.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Globe size={18} aria-hidden />
                      Ver sitio
                    </Link>
                  </Button>
                ) : null}
                {repository ? (
                  <Button
                    asChild
                    variant="outline"
                    className="flex-1 gap-2 rounded-xl border border-primary-light/50 bg-primary/10 font-medium text-primary-light hover:border-primary-light hover:bg-primary/20 hover:text-white sm:flex-none"
                  >
                    <Link
                      href={repository.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={18} aria-hidden />
                      Repositorio
                      <ExternalLink size={14} aria-hidden />
                    </Link>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
