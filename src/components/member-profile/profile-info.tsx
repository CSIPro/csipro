import { formatDistanceStrict } from "date-fns";
import { es } from "date-fns/locale";
import { GraduationCap, Mail, Rocket, SquareCode } from "lucide-react";
import { FC, ReactNode } from "react";

import { CopyButton } from "@/components/copy-button/copy-button";
import { MissingValue } from "@/components/empty-state/empty-state";
import { InfoCard } from "@/components/info-card/info-card";
import { MonoTechChip } from "@/components/tech-chip/mono-tech-chip";
import { formatLab, formatLabMonth } from "@/lib/dates";
import { getCargoPeriods, spansMembership } from "@/lib/trayectoria";
import { cn } from "@/lib/utils";
import { PopulatedMember } from "@/models/members";

import { CargoHistory, LeadershipTag } from "./cargo-history";
import { getPositionName } from "./member-status";

// "3 años", "8 meses"… How long the member has been (or was) in the lab.
const getTenure = (member: PopulatedMember) => {
  if (!member.fecha_entrada) return null;

  const start = new Date(member.fecha_entrada);
  const distance = (end: Date) =>
    formatDistanceStrict(end, start, { locale: es, roundingMethod: "floor" });

  if (member.estado === "activo") {
    return {
      value: distance(new Date()),
      detail: `Desde ${formatLabMonth(member.fecha_entrada)}`,
    };
  }

  if (member.fecha_salida) {
    return {
      value: distance(new Date(member.fecha_salida)),
      detail: `${formatLabMonth(member.fecha_entrada)} – ${formatLabMonth(member.fecha_salida)}`,
    };
  }

  // Graduated or inactive without an end date: show when they joined.
  return {
    value: formatLab(start, "yyyy"),
    detail: "Año de ingreso",
  };
};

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
  const periods = getCargoPeriods(member);
  // Most members have had one cargo since they joined, which fits next to that
  // date. Otherwise the card grows to list their cargos with their own dates.
  const hasHistory =
    periods.length > 1 ||
    (periods.length === 1 && !spansMembership(periods[0], member));

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-6 sm:px-10 md:grid-cols-3 lg:px-12">
      {/* 1. Their time in the lab */}
      <InfoCard
        icon={Rocket}
        label="Trayectoria en CSI PRO"
        className={cn(hasHistory && "md:col-span-2 md:row-span-2")}
      >
        {tenure ? (
          <Value
            detail={[tenure.detail, !hasHistory && position]
              .filter(Boolean)
              .join(" · ")}
          >
            {tenure.value}
          </Value>
        ) : (
          <MissingValue>Sin fecha de ingreso</MissingValue>
        )}
        {hasHistory ? (
          <CargoHistory periods={periods} />
        ) : periods[0]?.isLeadership ? (
          <LeadershipTag />
        ) : null}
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
                <MonoTechChip
                  name={tech.nombre}
                  logoUrl={tech.logo_monocromatico.url}
                />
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
