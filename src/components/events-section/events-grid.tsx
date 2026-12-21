import { FC } from "react";

import { EventCard } from "@/components/event-card/event-card";
import { PopulatedEvent } from "@/models/events";

// One page of events as compact cards, three per row on desktop.
export const EventsGrid: FC<{ events: Array<PopulatedEvent> }> = ({
  events,
}) => (
  <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
    {events.map((event) => (
      <li key={event.id}>
        <EventCard
          variant="compact"
          title={event.titulo}
          type={event.tipo}
          dates={event.fechas_horas}
          duration={event.duracion}
          image={event.imagen_principal}
          spots={event.cupos - event.asistentes.length}
          location={event.lugar}
          slug={event.slug}
          event={event}
        />
      </li>
    ))}
  </ul>
);
