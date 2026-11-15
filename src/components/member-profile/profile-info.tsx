import { format, formatDistanceStrict } from "date-fns";
import { es } from "date-fns/locale";
import { GraduationCap, Mail, Rocket, SquareCode } from "lucide-react";
import { CSSProperties, FC, ReactNode } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { CopyButton } from "@/components/copy-button/copy-button";
import { MissingValue } from "@/components/empty-state/empty-state";
import { CMS_URL, cn } from "@/lib/utils";
import { PopulatedMember } from "@/models/members";

import { getPositionName } from "./member-status";

const monthYear = (date: string) =>
  format(new Date(date), "LLL yyyy", { locale: es });

// "3 años", "8 meses"… How long the member has been (or was) in the lab.
const getTenure = (member: PopulatedMember) => {
  if (!member.fecha_entrada) return null;

  const start = new Date(member.fecha_entrada);
  const distance = (end: Date) =>
    formatDistanceStrict(end, start, { locale: es, roundingMethod: "floor" });

  if (member.estado === "activo") {
    return {
      value: distance(new Date()),
      detail: `Desde ${monthYear(member.fecha_entrada)}`,
    };
  }

  if (member.fecha_salida) {
    return {
      value: distance(new Date(member.fecha_salida)),
      detail: `${monthYear(member.fecha_entrada)} – ${monthYear(member.fecha_salida)}`,
    };
  }

  // Graduated or inactive without an end date: show when they joined.
  return {
    value: format(start, "yyyy"),
    detail: "Año de ingreso",
  };
};

interface CardProps {
  icon: typeof Mail;
  label: string;
  /** Optional control shown at the top-right of the card. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

// Every card shares the same structure: a small label, then the content.
const InfoCard: FC<CardProps> = ({
  icon: Icon,
  label,
  action,
  children,
  className,
}) => (
  <section
    className={cn(
      "flex flex-col rounded-2xl border border-primary-light/35 bg-surface/70 p-6 transition-colors hover:border-primary-light/60",
      className,
    )}
  >
    <div className="mb-4 flex min-h-7 items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
        <Icon size={14} aria-hidden />
        {label}
      </h3>
      {action}
    </div>
    {children}
  </section>
);

// Main value + one supporting line, the same in every card.
const Value: FC<{ children: ReactNode; detail?: ReactNode }> = ({
  children,
  detail,
}) => (
  <>
    <div className="text-xl font-semibold leading-snug text-white">
      {children}
    </div>
    {detail ? <p className="mt-1 text-sm text-white/55">{detail}</p> : null}
  </>
);

interface Props {
  member: PopulatedMember;
}

export const ProfileInfo: FC<Props> = ({ member }) => {
  const tenure = getTenure(member);
  const position = getPositionName(member.cargo);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-6 sm:px-10 md:grid-cols-3 lg:px-12">
      {/* 1. Their time in the lab */}
      <InfoCard icon={Rocket} label="Trayectoria en CSI PRO">
        {tenure ? (
          <Value detail={[tenure.detail, position].filter(Boolean).join(" · ")}>
            {tenure.value}
          </Value>
        ) : (
          <MissingValue>Sin fecha de ingreso</MissingValue>
        )}
      </InfoCard>

      {/* 2. Their studies */}
      <InfoCard icon={GraduationCap} label="Formación">
        {member.carrera ? (
          <Value detail="Universidad de Sonora">{member.carrera.nombre}</Value>
        ) : (
          <MissingValue />
        )}
      </InfoCard>

      {/* 3. How to reach them */}
      <InfoCard
        icon={Mail}
        label="Contacto"
        action={
          <CopyButton value={member.email} label="correo" variant="icon" />
        }
      >
        <Value>
          <a
            href={`mailto:${member.email}`}
            className="break-all text-base font-normal text-primary-light underline-offset-4 hover:underline"
          >
            {member.email}
          </a>
        </Value>
      </InfoCard>

      {/* 4. What they work with, full width */}
      <InfoCard
        icon={SquareCode}
        label="Tecnologías favoritas"
        className="md:col-span-3"
      >
        {member.tecnologias.length > 0 ? (
          <ul className="flex flex-wrap gap-3">
            {member.tecnologias.map((tech) => (
              <li key={tech.id}>
                <Chip background>
                  <ChipIcon>
                    {/* The monochrome logo used as a luminance mask: white
                        areas take the chip's purple and dark areas are cut
                        out, so letters inside a logo (like "TS") stay
                        readable even when the SVG paints them dark. */}
                    <span
                      aria-hidden
                      className="block size-[18px] bg-current"
                      style={
                        {
                          // The mode goes inside the shorthand: a separate
                          // mask-mode is reset by -webkit-mask in Chrome.
                          WebkitMask: `url(${CMS_URL}${tech.logo_monocromatico.url}) center / contain no-repeat`,
                          mask: `url(${CMS_URL}${tech.logo_monocromatico.url}) center / contain no-repeat luminance`,
                          WebkitMaskSourceType: "luminance",
                        } as CSSProperties
                      }
                    />
                  </ChipIcon>
                  <ChipLabel className="text-sm">{tech.nombre}</ChipLabel>
                </Chip>
              </li>
            ))}
          </ul>
        ) : (
          <MissingValue>Aún no ha agregado sus tecnologías</MissingValue>
        )}
      </InfoCard>
    </div>
  );
};
