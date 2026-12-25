import { devFixture } from "@/dev/fixture-data";
import { parseEach } from "@/lib/parse-each";
import { matchesSearch } from "@/lib/text";
import { API_URL } from "@/lib/utils";
import {
  CMSPaginatedResponse,
  createResponseSchema,
  generateEmptyResponse,
} from "@/models/cms-response";
import { PopulatedEvent } from "@/models/events";
import {
  MembersCount,
  PopulatedMember,
  PopulatedPaginatedMembersResponse,
} from "@/models/members";
import { PopulatedProject } from "@/models/projects";

export const fetchMember = async (slug: string) => {
  const fixture = await devFixture("miembros");
  if (fixture) {
    const sample = parseEach(
      "miembro",
      fixture as Array<unknown>,
      PopulatedMember,
    ).find((member) => member.slug === slug);
    // Without counts, so the page doesn't ask the CMS for the projects and
    // events of whoever has the sample's id there.
    if (sample) {
      const none = { docs: [], hasNextPage: false, totalDocs: 0 };
      return { ...sample, proyectos: none, eventos: none };
    }
  }

  const memberRes = await fetch(
    `${API_URL}/miembros?depth=2&where[slug][equals]=${encodeURIComponent(slug)}&limit=1`,
    {
      next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
    },
  );

  if (!memberRes.ok) {
    return null;
  }

  const membersData = await memberRes.json();
  const membersParse = PopulatedPaginatedMembersResponse.safeParse(membersData);

  if (!membersParse.success) {
    console.log(membersParse.error.format());

    for (const err of membersParse.error.errors) {
      console.error(err);
    }

    return null;
  }

  const memberData = membersParse.data.docs[0];

  if (!memberData) {
    return null;
  }

  return memberData;
};

export const fetchMemberById = async (id: number) => {
  const memberRes = await fetch(`${API_URL}/miembros/${id}?depth=2`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!memberRes.ok) {
    return null;
  }

  const memberData = await memberRes.json();
  const memberParse = PopulatedMember.safeParse(memberData);

  if (!memberParse.success) {
    console.log(memberParse.error.format());

    for (const err of memberParse.error.errors) {
      console.error(err);
    }

    return null;
  }

  return memberParse.data;
};

export const MEMBER_STATUSES = ["activo", "egresado", "inactivo"] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

// Public sort keys (used in the URL) mapped to the CMS sort field.
export const MEMBER_SORTS = {
  recientes: "-fecha_entrada",
  antiguos: "fecha_entrada",
  nombre: "short_name",
} as const;
export type MemberSort = keyof typeof MEMBER_SORTS;

interface MembersQuery {
  status?: MemberStatus;
  sort?: MemberSort;
}

export const fetchPopulatedMembers = async (
  limit: number,
  page: number,
  { status, sort }: MembersQuery = {},
) => {
  const params = new URLSearchParams({
    depth: "2",
    limit: String(limit),
    page: String(page),
  });
  if (status) params.set("where[estado][equals]", status);
  if (sort) params.set("sort", MEMBER_SORTS[sort]);

  const membersRes = await fetch(`${API_URL}/miembros?${params.toString()}`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!membersRes.ok) {
    return generateEmptyResponse();
  }

  const membersData = await membersRes.json();
  const membersParse = PopulatedPaginatedMembersResponse.safeParse(membersData);

  if (!membersParse.success) {
    console.log(membersParse.error.format());

    for (const err of membersParse.error.errors) {
      console.error(err);
    }

    return generateEmptyResponse();
  }

  return membersParse.data;
};

export const getMemberEvents = async (memberId: number) => {
  const eventsRes = await fetch(`${API_URL}/miembros/${memberId}/events`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!eventsRes.ok) {
    return generateEmptyResponse();
  }

  const MembersEventsResponse = createResponseSchema(PopulatedEvent);

  const eventsData = await eventsRes.json();

  const events = MembersEventsResponse.safeParse(eventsData);

  if (!events.success) {
    console.log(events.error);
    return generateEmptyResponse();
  }

  return events.data;
};

export const getMemberProjects = async (memberId: number) => {
  const projectsRes = await fetch(`${API_URL}/miembros/${memberId}/projects`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!projectsRes.ok) {
    return generateEmptyResponse();
  }

  const MembersProjectsResponse = createResponseSchema(PopulatedProject);

  const projectsData = await projectsRes.json();

  const projects = MembersProjectsResponse.safeParse(projectsData);

  if (!projects.success) {
    console.log(projects.error);
    return generateEmptyResponse();
  }

  return projects.data;
};

export const countMembers = async () => {
  const fixture = await devFixture("miembros/count");
  if (fixture) return MembersCount.parse(fixture);

  const countRes = await fetch(`${API_URL}/miembros/count`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!countRes.ok) {
    return MembersCount.parse({ active: 0, inactive: 0, graduated: 0 });
  }

  const countsData = await countRes.json();

  const countsParse = MembersCount.safeParse(countsData);

  if (!countsParse.success) {
    console.log(countsParse.error.format());
    return MembersCount.parse({ active: 0, inactive: 0, graduated: 0 });
  }

  return countsParse.data;
};

// Every member, for the Nosotros list: the lab is small, so the search
// (which ignores accents, unlike the CMS), filters, sorting and paging
// happen here. Hence pagination=false: a limit would silently drop members
// from the list, the counts and the search. Next caches the request.
const fetchAllMembers = async () => {
  const fixture = await devFixture("miembros");
  if (fixture)
    return parseEach("miembro", fixture as Array<unknown>, PopulatedMember);

  const res = await fetch(`${API_URL}/miembros?depth=2&pagination=false`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!res.ok) return [];

  // Only the docs: without pagination, the paging fields say nothing.
  const parsed = CMSPaginatedResponse.pick({ docs: true }).safeParse(
    await res.json(),
  );
  if (!parsed.success) {
    console.warn("CMS: unexpected miembros response", parsed.error);
    return [];
  }

  return parseEach("miembro", parsed.data.docs, PopulatedMember);
};

// Everything a visitor might type to find someone.
const searchableText = (member: PopulatedMember) =>
  [
    member.nombres,
    member.apellidos,
    member.short_name,
    typeof member.cargo === "string" ? member.cargo : member.cargo?.nombre,
    member.carrera?.nombre,
  ]
    .filter(Boolean)
    .join(" ");

interface FilteredMembersQuery {
  /** Free text matched against names, position and degree. */
  query?: string;
  statuses?: Array<MemberStatus>;
  sort?: MemberSort;
  page: number;
  perPage: number;
}

// The members list with its search and filters applied, plus the counts
// for the status options (which follow the search, so they match what
// you'd see).
export const fetchFilteredMembers = async ({
  query = "",
  statuses = [],
  sort,
  page,
  perPage,
}: FilteredMembersQuery) => {
  const members = await fetchAllMembers();

  const matching = members.filter((member) =>
    matchesSearch(searchableText(member), query),
  );

  const counts = {
    all: matching.length,
    ...(Object.fromEntries(
      MEMBER_STATUSES.map((status) => [
        status,
        matching.filter((member) => member.estado === status).length,
      ]),
    ) as Record<MemberStatus, number>),
  };

  const filtered =
    statuses.length > 0
      ? matching.filter((member) => statuses.includes(member.estado))
      : [...matching];

  // Without a sort, keep the CMS order. Members without a join date go last.
  const joined = (member: PopulatedMember) =>
    member.fecha_entrada ? new Date(member.fecha_entrada).getTime() : null;
  if (sort === "nombre") {
    filtered.sort((a, b) => a.short_name.localeCompare(b.short_name, "es"));
  } else if (sort === "recientes" || sort === "antiguos") {
    filtered.sort((a, b) => {
      const [first, second] = [joined(a), joined(b)];
      if (first === null) return second === null ? 0 : 1;
      if (second === null) return -1;
      return sort === "recientes" ? second - first : first - second;
    });
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);

  return {
    docs: filtered.slice((currentPage - 1) * perPage, currentPage * perPage),
    counts,
    currentPage,
    totalPages,
  };
};
