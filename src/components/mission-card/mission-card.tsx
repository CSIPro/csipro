import {
  Code2,
  Database,
  LucideIcon,
  Palette,
  ShieldCheck,
} from "lucide-react";
import { FC } from "react";

// What the team did to build the site, one card each.
const PILLARS: Array<{ icon: LucideIcon; title: string; description: string }> =
  [
    {
      icon: Palette,
      title: "Diseño",
      description: "Interfaces atractivas y fáciles de usar.",
    },
    {
      icon: Code2,
      title: "Frontend",
      description: "Código preciso, rápido y accesible.",
    },
    {
      icon: Database,
      title: "Backend y datos",
      description: "Una base de datos eficiente y ordenada.",
    },
    {
      icon: ShieldCheck,
      title: "APIs seguras",
      description: "Todo conectado de forma segura.",
    },
  ];

// The mission as a lead sentence, followed by what the team built.
export const MissionCard: FC = () => {
  return (
    <div className="flex w-full flex-col gap-8">
      <div className="space-y-3">
        <p className="max-w-3xl text-pretty text-xl leading-snug text-white md:text-2xl">
          Somos un equipo que{" "}
          <span className="text-primary-light">
            fusiona creatividad y tecnología
          </span>{" "}
          para convertir ideas en una{" "}
          <span className="text-primary-light">experiencia digital</span>{" "}
          sólida, atractiva y funcional.
        </p>
        <p className="text-sm text-white/50">Así construimos esta página:</p>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {PILLARS.map(({ icon: Icon, title, description }) => (
          <li
            key={title}
            className="flex flex-col rounded-2xl border border-primary-light/35 bg-surface/70 p-5 transition-colors hover:border-primary-light/60 md:p-6"
          >
            <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/20 text-primary-light ring-1 ring-primary-light/35">
              <Icon size={20} aria-hidden />
            </span>
            <p className="font-semibold text-white">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/55">
              {description}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};
