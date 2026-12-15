import { devFixture } from "@/dev/fixture-data";
import { parseEach } from "@/lib/parse-each";
import { matchesSearch } from "@/lib/text";
import { API_URL } from "@/lib/utils";
import {
  CMSPaginatedResponse,
  generateEmptyResponse,
} from "@/models/cms-response";
import {
  PopulatedEvent,
  PopulatedPaginatedEventsResponse,
} from "@/models/events";

export const fetchEvent = async (slug: string) => {
  const eventRes = await fetch(
    `${API_URL}/eventos?depth=2&where[slug][equals]=${encodeURIComponent(slug)}&limit=1`,
    {
      next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
    },
  );

  if (!eventRes.ok) {
    return null;
  }

  const eventData = await eventRes.json();
  const eventParse = PopulatedPaginatedEventsResponse.safeParse(eventData);

  if (!eventParse.success) {
    console.log(eventParse.error.format());

    for (const err of eventParse.error.errors) {
      console.error(err);
    }

    return null;
  }

  const event = eventParse.data.docs[0];

  if (!event) {
    return null;
  }

  return event;
};

export const fetchEventById = async (id: number) => {
  const eventRes = await fetch(`${API_URL}/eventos/${id}?depth=2`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!eventRes.ok) {
    return null;
  }

  const eventData = await eventRes.json();
  const eventParse = PopulatedEvent.safeParse(eventData);

  if (!eventParse.success) {
    console.log(eventParse.error.format());
    return null;
  }

  return eventParse.data;
};

export const fetchPopulatedEvents = async (
  limit: number,
  currentPage: number,
) => {
  const eventsRes = await fetch(
    `${API_URL}/eventos?depth=2&limit=${limit}&page=${currentPage}`,
    {
      next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
    },
  );

  if (!eventsRes.ok) {
    return generateEmptyResponse();
  }

  const eventsData = await eventsRes.json();

  const events = PopulatedPaginatedEventsResponse.safeParse(eventsData);

  if (!events.success) {
    console.log(events.error);
    return generateEmptyResponse();
  }

  events.data.docs.sort((a, b) => {
    return (
      new Date(b.fechas_horas[b.fechas_horas.length - 1].fecha_hora).getTime() -
      new Date(a.fechas_horas[a.fechas_horas.length - 1].fecha_hora).getTime()
    );
  });

  return events.data;
};

// Every event, for the events page: the lab has few, so filtering, sorting
// and paging happen here instead of in several CMS queries. Next caches the
// request, so the header and the list share it. Null when the CMS can't be
// reached or answers with something unexpected; an empty list means it has
// no events.
export const fetchAllEvents = async () => {
  const fixture = await devFixture("eventos");
  if (fixture)
    return parseEach("evento", fixture as Array<unknown>, PopulatedEvent);

  const res = await fetch(`${API_URL}/eventos?depth=2&limit=100`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  }).catch((error: unknown) => {
    console.warn("CMS: couldn't reach eventos", error);
    return null;
  });

  if (!res?.ok) return null;

  const parsed = CMSPaginatedResponse.safeParse(await res.json());
  if (!parsed.success) {
    console.warn("CMS: unexpected eventos response", parsed.error);
    return null;
  }

  return parseEach("evento", parsed.data.docs, PopulatedEvent);
};

const eventTimes = (event: PopulatedEvent) =>
  event.fechas_horas.map((date) => new Date(date.fecha_hora).getTime());

// Upcoming: at least one date still ahead (this includes ongoing events).
const isUpcoming = (event: PopulatedEvent, now: number) =>
  eventTimes(event).some((time) => time > now);

// What the events page header needs: the next event to come (if any), how
// many have already happened, and which kinds of events the lab runs.
export const fetchEventsOverview = async () => {
  const events = await fetchAllEvents();
  if (!events) return null;

  const now = Date.now();

  // The soonest event that still has a date ahead.
  const upcoming = events
    .map((event) => ({
      event,
      nextDate: Math.min(...eventTimes(event).filter((time) => time > now)),
    }))
    .filter(({ nextDate }) => Number.isFinite(nextDate))
    .sort((a, b) => a.nextDate - b.nextDate)[0];

  return {
    next: upcoming
      ? { event: upcoming.event, date: new Date(upcoming.nextDate) }
      : null,
    completed: events.filter((event) => !isUpcoming(event, now)).length,
    types: Array.from(new Set(events.map((event) => event.tipo))),
  };
};

export const EVENT_STATUSES = ["proximos", "finalizados"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

// Everything a visitor might type to find an event.
const searchableText = (event: PopulatedEvent) =>
  [
    event.titulo,
    event.tipo,
    event.lugar,
    ...event.participantes.map((member) => member.short_name),
  ].join(" ");

interface EventsQuery {
  /** Free text matched against title, type, place and organizers. */
  query?: string;
  statuses?: Array<EventStatus>;
  /** Event types as written in the URL, compared without case. */
  types?: Array<string>;
  /** Newest first unless "antiguos". */
  sort?: "antiguos";
  page: number;
  perPage: number;
}

// The events list with its search and filters applied, plus the counts for
// the menu (which follow the search and type filter, so they match what
// you'd see).
export const fetchFilteredEvents = async ({
  query = "",
  statuses = [],
  types: pickedTypes = [],
  sort,
  page,
  perPage,
}: EventsQuery) => {
  const all = await fetchAllEvents();
  const events = all ?? [];
  const now = Date.now();

  const matching = events.filter((event) =>
    matchesSearch(searchableText(event), query),
  );

  const picked = pickedTypes.map((type) => type.toLowerCase());
  const ofType =
    picked.length > 0
      ? matching.filter((event) => picked.includes(event.tipo.toLowerCase()))
      : matching;

  const counts = {
    all: ofType.length,
    proximos: ofType.filter((event) => isUpcoming(event, now)).length,
    finalizados: ofType.filter((event) => !isUpcoming(event, now)).length,
  };

  // Both statuses, or none, means every event.
  const filtered =
    statuses.length === 1
      ? ofType.filter((event) =>
          statuses[0] === "proximos"
            ? isUpcoming(event, now)
            : !isUpcoming(event, now),
        )
      : [...ofType];

  // By each event's last date, the same date the list used before. An event
  // saved without dates goes by when it was created, so the order stays put.
  const lastDate = (event: PopulatedEvent) =>
    event.fechas_horas.length > 0
      ? Math.max(...eventTimes(event))
      : new Date(event.createdAt).getTime();
  filtered.sort((a, b) =>
    sort === "antiguos" ? lastDate(a) - lastDate(b) : lastDate(b) - lastDate(a),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);

  return {
    docs: filtered.slice((currentPage - 1) * perPage, currentPage * perPage),
    // The CMS couldn't be read: the list is empty because of that, not
    // because there are no events.
    failed: all === null,
    counts,
    currentPage,
    totalPages,
    // Every type with how many events it has, for the filter menu.
    types: Array.from(new Set(events.map((event) => event.tipo))).map(
      (type) => ({
        type,
        count: matching.filter((event) => event.tipo === type).length,
      }),
    ),
  };
};
