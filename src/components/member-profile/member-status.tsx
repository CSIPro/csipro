import { FC } from "react";

import { Chip, ChipLabel } from "@/components/chip/chip";
import { hasText } from "@/lib/text";
import { PopulatedMember } from "@/models/members";

const STATUS = {
  activo: { label: "Activo", variant: "green" },
  egresado: { label: "Egresado", variant: "orange" },
  inactivo: { label: "Inactivo", variant: "gray" },
} as const;

export const StatusChip: FC<{ status: PopulatedMember["estado"] }> = ({
  status,
}) => {
  const { label, variant } = STATUS[status];

  return (
    <Chip variant={variant} background>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      <ChipLabel className="text-sm">{label}</ChipLabel>
    </Chip>
  );
};

export const getStatusLabel = (status: PopulatedMember["estado"]) =>
  STATUS[status].label;

export const getPositionName = (cargo: PopulatedMember["cargo"]) => {
  if (!cargo) return null;
  const name = typeof cargo === "string" ? cargo : cargo.nombre;
  return hasText(name) ? name : null;
};
