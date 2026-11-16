import { FC } from "react";

import { Chip, ChipLabel } from "@/components/chip/chip";

interface Props {
  totals: { "en-proceso": number; finalizados: number; "en-pausa": number };
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

// Title, a short intro and a summary of the projects by status, in the same
// colors as each project's status chip.
export const ProjectsHero: FC<Props> = ({ totals }) => {
  const summary = [
    {
      count: totals["en-proceso"],
      label: plural(totals["en-proceso"], "en proceso", "en proceso"),
      variant: "blue",
    },
    {
      count: totals.finalizados,
      label: plural(totals.finalizados, "finalizado", "finalizados"),
      variant: "purple",
    },
    {
      count: totals["en-pausa"],
      label: plural(totals["en-pausa"], "en pausa", "en pausa"),
      variant: "orange",
    },
  ].filter(({ count }) => count > 0);

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 pb-12 pt-12 text-center sm:px-10 lg:px-12 lg:pb-16 lg:pt-20">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-balance text-4xl font-bold leading-tight sm:text-6xl">
          ¡Descubre los proyectos del{" "}
          <span className="text-primary">CSI&nbsp;PRO</span>!
        </h1>
        <p className="max-w-xl text-pretty text-base text-white/65 sm:text-lg">
          Proyectos de los miembros del laboratorio que resuelven problemas
          reales con nuevas tecnologías.
        </p>
      </div>

      {summary.length > 0 ? (
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {summary.map(({ label, variant }) => (
            <li key={label}>
              <Chip
                variant={variant as "blue" | "purple" | "orange"}
                background
              >
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden
                />
                <ChipLabel className="text-sm">{label}</ChipLabel>
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};
