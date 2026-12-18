import { devFixture } from "@/dev/fixture-data";
import { parseEach } from "@/lib/parse-each";
import { matchesSearch } from "@/lib/text";
import { API_URL } from "@/lib/utils";
import {
  CMSPaginatedResponse,
  generateEmptyResponse,
} from "@/models/cms-response";
import {
  PopulatedPaginatedProjectsResponse,
  PopulatedProject,
  ProjectsCount,
} from "@/models/projects";

export const fetchProject = async (slug: string) => {
  const projectRes = await fetch(
    `${API_URL}/proyectos?depth=2&where[slug][equals]=${encodeURIComponent(slug)}&limit=1`,
    {
      next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
    },
  );

  if (!projectRes.ok) {
    return null;
  }

  const projectsData = await projectRes.json();
  const projectsParse =
    PopulatedPaginatedProjectsResponse.safeParse(projectsData);

  if (!projectsParse.success) {
    console.log(projectsParse.error.format());

    for (const err of projectsParse.error.errors) {
      console.error(err);
    }

    return null;
  }

  const projectData = projectsParse.data.docs[0];

  if (!projectData) {
    return null;
  }

  return projectData;
};

export const fetchProjectById = async (id: number) => {
  const projectRes = await fetch(`${API_URL}/proyectos/${id}?depth=2`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!projectRes.ok) {
    return null;
  }

  const projectData = await projectRes.json();
  const projectParse = PopulatedProject.safeParse(projectData);

  if (!projectParse.success) {
    console.log(projectParse.error.format());

    for (const err of projectParse.error.errors) {
      console.error(err);
    }

    return null;
  }

  return projectParse.data;
};

export const fetchPopulatedProjects = async (
  limit: number,
  currentPage: number,
) => {
  const projectRes = await fetch(
    `${API_URL}/proyectos?depth=2&limit=${limit}&page=${currentPage}`,
    {
      next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
    },
  );

  if (!projectRes.ok) {
    return generateEmptyResponse();
  }

  const projectsData = await projectRes.json();

  const projects = PopulatedPaginatedProjectsResponse.safeParse(projectsData);

  if (!projects.success) {
    console.log(projects.error.format());
    return generateEmptyResponse();
  }

  return projects.data;
};

export const countProjects = async () => {
  const fixture = await devFixture("proyectos/count");
  if (fixture) return ProjectsCount.parse(fixture);

  const countRes = await fetch(`${API_URL}/proyectos/count`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });

  if (!countRes.ok) {
    return { active: 0, inactive: 0, finished: 0 };
  }

  const countsData = await countRes.json();

  const countsParse = ProjectsCount.safeParse(countsData);

  if (!countsParse.success) {
    console.log(countsParse.error.format());
    return { active: 0, inactive: 0, finished: 0 };
  }

  return countsParse.data;
};

// Every project, for the projects page: the lab has few, so filtering,
// sorting and paging happen here. pagination=false: a limit would silently
// drop projects from the list, the counts and the search. Next caches the
// request, so the header and the list share it. Null when the CMS can't be reached or answers with
// something unexpected; an empty list means it has no projects.
export const fetchAllProjects = async () => {
  const fixture = await devFixture("proyectos");
  if (fixture) {
    return parseEach("proyecto", fixture as Array<unknown>, PopulatedProject);
  }

  const res = await fetch(`${API_URL}/proyectos?depth=2&pagination=false`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  }).catch((error: unknown) => {
    console.warn("CMS: couldn't reach proyectos", error);
    return null;
  });

  if (!res?.ok) return null;

  // Only the docs: without pagination, the paging fields say nothing.
  const parsed = CMSPaginatedResponse.pick({ docs: true }).safeParse(
    await res.json(),
  );
  if (!parsed.success) {
    console.warn("CMS: unexpected proyectos response", parsed.error);
    return null;
  }

  return parseEach("proyecto", parsed.data.docs, PopulatedProject);
};

// URL value → CMS status, in the order the tabs show them.
export const PROJECT_STATUS_FILTERS = {
  "en-proceso": "Activo",
  finalizados: "Finalizado",
  "en-pausa": "Inactivo",
} as const satisfies Record<string, PopulatedProject["estado"]>;
export type ProjectStatusFilter = keyof typeof PROJECT_STATUS_FILTERS;

// Everything a visitor might type to find a project.
const searchableText = (project: PopulatedProject) =>
  [
    project.nombre,
    project.subtitulo,
    project.tipo_sistema,
    ...project.tecnologias.map(({ tecnologia }) => tecnologia.nombre),
    ...project.participantes.map(({ miembro }) => miembro.short_name),
  ].join(" ");

interface ProjectsQuery {
  /** Free text matched against name, subtitle, technologies and members. */
  query?: string;
  statuses?: Array<ProjectStatusFilter>;
  /** System types as written in the URL (lowercase), e.g. "aplicación web". */
  types?: Array<string>;
  /** Newest first unless "antiguos". */
  sort?: "antiguos";
  page: number;
  perPage: number;
}

// The projects list with its search and filters applied, plus the counts
// for the status options (which follow the search and type filter, so they
// match what you'd see) and the header summary.
export const fetchFilteredProjects = async ({
  query = "",
  statuses = [],
  types: pickedTypes = [],
  sort,
  page,
  perPage,
}: ProjectsQuery) => {
  const all = await fetchAllProjects();
  const projects = all ?? [];

  const countByStatus = (list: Array<PopulatedProject>) => ({
    all: list.length,
    ...(Object.fromEntries(
      Object.entries(PROJECT_STATUS_FILTERS).map(([key, value]) => [
        key,
        list.filter((project) => project.estado === value).length,
      ]),
    ) as Record<ProjectStatusFilter, number>),
  });

  const matching = projects.filter((project) =>
    matchesSearch(searchableText(project), query),
  );

  const picked = pickedTypes.map((type) => type.toLowerCase());
  const ofType =
    picked.length > 0
      ? matching.filter((project) =>
          picked.includes(project.tipo_sistema.toLowerCase()),
        )
      : matching;

  const wanted = statuses.map((status) => PROJECT_STATUS_FILTERS[status]);
  const filtered =
    wanted.length > 0
      ? ofType.filter((project) => wanted.includes(project.estado))
      : [...ofType];

  const start = (project: PopulatedProject) =>
    new Date(project.fecha_inicio).getTime();
  filtered.sort((a, b) =>
    sort === "antiguos" ? start(a) - start(b) : start(b) - start(a),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);

  return {
    docs: filtered.slice((currentPage - 1) * perPage, currentPage * perPage),
    // The CMS couldn't be read: the list is empty because of that, not
    // because there are no projects.
    failed: all === null,
    counts: countByStatus(ofType),
    // The header summary always describes every project.
    totals: countByStatus(projects),
    currentPage,
    totalPages,
    types: Array.from(new Set(projects.map((p) => p.tipo_sistema))).map(
      (type) => ({
        type,
        // Follows the search, like the status counts.
        count: matching.filter((p) => p.tipo_sistema === type).length,
      }),
    ),
  };
};
