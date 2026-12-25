// Dev-only stand-ins for CMS responses, picked with the data toggle (see
// data-toggle.tsx). Each set is shaped like what the CMS returns, so it goes
// through the same schemas and components as the real data.
//
// Images are files from /public, served at /api/media/fixtures/… by a dev
// rewrite in next.config.mjs. They load when NEXT_PUBLIC_API_URL points at
// this dev server (e.g. http://localhost:3001).

export const FIXTURE_SETS = [
  "demo",
  "worst",
  "empty",
  "one",
  "no-dates",
  "many",
] as const;
export type FixtureSet = (typeof FIXTURE_SETS)[number];

export type FixtureKey =
  | "eventos"
  | "proyectos"
  | "miembros"
  | "miembros/count"
  | "proyectos/count"
  | "equipo-creativo"
  | "hitos";

const STAMP = "2026-01-01T00:00:00.000Z";
const DAY = 24 * 60 * 60 * 1000;

// A date relative to now at 18:00 Hermosillo time (01:00 UTC the next day),
// so upcoming events stay upcoming whenever the fixture is viewed.
const daysFromNow = (days: number) => {
  const date = new Date(Date.now() + days * DAY);
  date.setUTCHours(1, 0, 0, 0);
  return date.toISOString();
};

let nextMediaId = 1;
const media = (
  path: string,
  width: number,
  height: number,
  alt = "",
  mimeType = path.endsWith(".png")
    ? "image/png"
    : path.endsWith(".svg")
      ? "image/svg+xml"
      : path.endsWith(".jpg") || path.endsWith(".JPG")
        ? "image/jpeg"
        : "image/webp",
) => ({
  id: nextMediaId++,
  alt,
  filename: path.split("/").pop()!,
  mimeType,
  filesize: 120_000,
  width,
  height,
  url: `/api/media/fixtures${path}`,
  createdAt: STAMP,
  updatedAt: STAMP,
});

const PORTRAITS = [
  "/creative-team/saul-ramos/saul-ramos-small.webp",
  "/creative-team/karla-lerma/karla-lerma-small.webp",
  "/creative-team/kevin-ochoa/kevin-ochoa-small.webp",
  "/creative-team/andres-antelo/andres-antelo-small.webp",
  "/creative-team/luis-hernandez/luis-hernandez-small.webp",
  "/creative-team/veronica-rodriguez/veronica-rodriguez-small.webp",
  "/creative-team/karolina-badilla/karolina-badilla-small.webp",
];

const DEGREE = {
  id: 1,
  nombre: "Ingeniería en Sistemas de Información",
  codigo: "ISI",
  slug: "isi",
  createdAt: STAMP,
  updatedAt: STAMP,
};

// Cargo histories, dated like the CMS does: day 1 of the month at 12:00 UTC.
const CARGOS = {
  miembro: { id: 101, nombre: "Miembro", es_liderazgo: false },
  desarrollo: { id: 102, nombre: "Desarrollo", es_liderazgo: false },
  presidente: { id: 103, nombre: "Presidente", es_liderazgo: true },
  vicepresidente: { id: 104, nombre: "Vicepresidente", es_liderazgo: true },
  largo: {
    id: 105,
    nombre:
      "Coordinación General de Vinculación, Proyectos Estratégicos y Relaciones Institucionales",
    es_liderazgo: true,
  },
};

const monthDate = (month: string) => `${month}-01T12:00:00.000Z`;

let nextPeriodId = 1;
const period = (
  cargo: keyof typeof CARGOS,
  inicio: string | null,
  fin: string | null,
) => ({
  id: `periodo-${nextPeriodId++}`,
  cargo: CARGOS[cargo],
  fecha_inicio: inicio && monthDate(inicio),
  fecha_fin: fin && monthDate(fin),
});

// The options that follow from a history (oldest first), as the CMS sets them.
const withHistory = (...trayectoria: Array<ReturnType<typeof period>>) => ({
  trayectoria,
  cargo: trayectoria[trayectoria.length - 1].cargo,
  fecha_entrada: trayectoria[0].fecha_inicio,
});

let nextMemberId = 1;
const member = (
  nombres: string,
  apellidos: string,
  short_name: string,
  options: {
    photo?: string;
    photoSize?: [number, number];
    estado?: "activo" | "egresado" | "inactivo";
    cargo?: string | { id: number; nombre: string } | null;
    fecha_entrada?: string | null;
    fecha_salida?: string | null;
    trayectoria?: Array<ReturnType<typeof period>>;
    proyectos?: number;
    eventos?: number;
  } = {},
) => {
  const id = nextMemberId++;
  const [width, height] = options.photoSize ?? [400, 533];
  return {
    id,
    nombres,
    apellidos,
    short_name,
    subtitle: "",
    fecha_nacimiento: null,
    email: `miembro${id}@example.com`,
    redes: [],
    portfolio: null,
    sobre_mi: null,
    estado: options.estado ?? "activo",
    slug: `miembro-${id}`,
    fecha_entrada:
      options.fecha_entrada === undefined ? STAMP : options.fecha_entrada,
    fecha_salida: options.fecha_salida ?? null,
    foto: media(
      options.photo ?? PORTRAITS[id % PORTRAITS.length],
      width,
      height,
      short_name,
    ),
    "fotos-secundarias": [],
    carrera: DEGREE,
    tecnologias: [],
    cargo: options.cargo ?? null,
    // Left out unless given, like a CMS without this field.
    ...(options.trayectoria && { trayectoria: options.trayectoria }),
    intereses: [],
    // The member list reads these counts (depth=2 joins).
    proyectos: {
      docs: [],
      hasNextPage: false,
      totalDocs: options.proyectos ?? 0,
    },
    eventos: { docs: [], hasNextPage: false, totalDocs: options.eventos ?? 0 },
    resume: null,
    createdAt: STAMP,
    updatedAt: STAMP,
  };
};

// A "hito" for the Nosotros timeline, shaped like the CMS's.
let nextMilestoneId = 1;
const milestone = (fields: {
  tipo: "fundacion" | "generacion" | "logro";
  fecha: string;
  titulo: string;
  descripcion: string;
  solo_anio?: boolean;
  imagen?: ReturnType<typeof media> | null;
  enlace?: string | null;
}) => ({
  id: nextMilestoneId++,
  solo_anio: false,
  imagen: null,
  enlace: null,
  ...fields,
});

type Member = ReturnType<typeof member>;

let nextEventId = 1;
const event = (fields: {
  tipo: string;
  titulo: string;
  dates: Array<string>;
  lugar: string;
  cupos: number;
  asistentes?: number;
  participantes: Array<Member>;
  image: ReturnType<typeof media>;
  createdAt?: string;
}) => {
  const id = nextEventId++;
  return {
    id,
    tipo: fields.tipo,
    titulo: fields.titulo,
    slug: `evento-${id}`,
    fechas_horas: fields.dates.map((fecha_hora, index) => ({
      id: `fecha-${id}-${index}`,
      fecha_hora,
    })),
    descripcion: null,
    asistentes: Array.from({ length: fields.asistentes ?? 0 }, (_, index) => ({
      id: `asistente-${id}-${index}`,
      nombre: "Asistente",
      apellido: `${index + 1}`,
      email: `asistente${index + 1}@example.com`,
      expediente: null,
    })),
    requisitos: [],
    publicaciones: [],
    lugar: fields.lugar,
    duracion: 2,
    cupos: fields.cupos,
    participantes: fields.participantes,
    imagen_principal: fields.image,
    imagenes_secundarias: [],
    createdAt: fields.createdAt ?? STAMP,
    updatedAt: STAMP,
  };
};

const role = (id: number, name: string) => ({
  id,
  role: name,
  description: null,
  createdAt: STAMP,
  updatedAt: STAMP,
});

let nextProjectId = 1;
const project = (fields: {
  nombre: string;
  subtitulo: string;
  tipo_sistema:
    | "Aplicación Web"
    | "Aplicación Móvil"
    | "Aplicación de Escritorio";
  estado: "Activo" | "Inactivo" | "Finalizado";
  fecha_inicio: string;
  fecha_termino?: string | null;
  cover: ReturnType<typeof media>;
  logo?: ReturnType<typeof media> | null;
  color?: string | null;
  participantes: Array<Member>;
}) => {
  const id = nextProjectId++;
  return {
    id,
    nombre: fields.nombre,
    participantes: fields.participantes.map((miembro, index) => ({
      id: `participante-${id}-${index}`,
      miembro,
      descripcion: null,
      roles: [{ id: `rol-${id}-${index}`, rol: role(1, "Desarrollo") }],
    })),
    tipo_sistema: fields.tipo_sistema,
    logo: fields.logo ?? null,
    slug: `proyecto-${id}`,
    titles: [],
    subtitulo: fields.subtitulo,
    descripcion: null,
    imagen_principal: fields.cover,
    imagenes_secundarias: [],
    tecnologias: [],
    fecha_inicio: fields.fecha_inicio,
    fecha_termino: fields.fecha_termino ?? null,
    estado: fields.estado,
    url: null,
    github_url: null,
    color: fields.color ?? null,
    links: [],
  };
};

const COVERS = {
  braintive: media(
    "/landing-hero/braintive/braintive-2024-1-small.webp",
    1200,
    675,
    "Equipo de BrainTive",
  ),
  gen2020: media(
    "/landing-hero/gen-2020-2025/miembros-csipro-gen-2020-2025-small.webp",
    1200,
    675,
    "Generación 2020–2025",
  ),
  gen2017: media(
    "/landing-hero/gen-2017-2024/miembros-csipro-gen-2017-2024-small.webp",
    1200,
    675,
    "Generación 2017–2024",
  ),
  movilidad: media(
    "/imagenes-temp/movilidad-cover.webp",
    1080,
    1080,
    "Movilidad",
  ),
  movilidadLogo: media("/imagenes-temp/movilidad-logo.svg", 512, 512, "Logo"),
  alfa: media("/imagenes-temp/alfa.png", 512, 512, "Alfa"),
  github: media("/assets/github-event.jpg", 1200, 630, "Taller de GitHub"),
};

// The cut-out portraits the creative team cards were designed around.
const CUTOUTS = {
  saul: "/creative-team/saul-ramos/saul-ramos-medium.webp",
  karla: "/creative-team/karla-lerma/karla-lerma-medium.webp",
  karolina: "/creative-team/karolina-badilla/karolina-badilla-medium.webp",
  andres: "/creative-team/andres-antelo/andres-antelo-medium.webp",
  luis: "/creative-team/luis-hernandez/luis-hernandez-medium.webp",
  veronica: "/creative-team/veronica-rodriguez/veronica-rodriguez-medium.webp",
  kevin: "/creative-team/kevin-ochoa/kevin-ochoa-medium.webp",
};

type Color =
  | "default"
  | "pink"
  | "orange"
  | "cyan"
  | "lightPurple"
  | "red"
  | "green";

// The "Equipo creativo" global as the CMS returns it with depth 2.
let nextRowId = 1;
const creativeTeam = (fields: {
  fotos: Array<ReturnType<typeof media>>;
  integrantes: Array<{
    miembro:
      | (Omit<Member, "foto"> & { foto: ReturnType<typeof media> | null })
      | null;
    puesto: string;
    especialidades?: Array<string> | null;
    foto?: ReturnType<typeof media> | null;
    color?: Color | null;
    encuadre?: { zoom?: number; x?: number; y?: number } | null;
  }>;
}) => ({
  id: 1,
  globalType: "equipo-creativo",
  fotos: fields.fotos.map((imagen) => ({ id: `foto-${nextRowId++}`, imagen })),
  integrantes: fields.integrantes.map((integrante) => ({
    id: `integrante-${nextRowId++}`,
    especialidades: null,
    foto: null,
    color: "default",
    encuadre: null,
    ...integrante,
  })),
  createdAt: STAMP,
  updatedAt: STAMP,
});

// ---------------------------------------------------------------------------
// Demo: the kind data the design was drawn against.

const demoTeam = [
  member("Saúl", "Ramos", "Saúl Ramos"),
  member("Karla", "Lerma", "Karla Lerma"),
  member("Kevin", "Ochoa", "Kevin Ochoa"),
];

const daysAgo = (days: number) =>
  new Date(Date.now() - days * DAY).toISOString();

const demoMembers = [
  ...demoTeam,
  member("Andrés", "Antelo", "Andrés Antelo", {
    cargo: "Desarrollo",
    proyectos: 3,
  }),
  member("Luis", "Hernández", "Luis Hernández", { proyectos: 2 }),
  member("Verónica", "Rodríguez", "Verónica Rodríguez", { eventos: 4 }),
  member("Karolina", "Badilla", "Karolina Badilla", {
    estado: "egresado",
    proyectos: 5,
  }),
  member("David", "Núñez", "David Núñez", { estado: "egresado" }),
  // Cargo histories: leads now, used to lead, never led, one cargo so far.
  member("Renata", "Bórquez", "Renata Bórquez", {
    ...withHistory(
      period("miembro", "2023-01", "2025-01"),
      period("presidente", "2025-01", null),
    ),
    proyectos: 3,
  }),
  member("Marco Antonio", "Salas Duarte", "Marco Salas", {
    ...withHistory(
      period("miembro", "2021-08", "2023-01"),
      period("presidente", "2023-01", "2025-01"),
      period("miembro", "2025-01", null),
    ),
    proyectos: 4,
  }),
  member("Iván", "Mendívil", "Iván Mendívil", {
    ...withHistory(
      period("miembro", "2022-08", "2024-01"),
      period("desarrollo", "2024-01", null),
    ),
    proyectos: 2,
  }),
  member("Lucía", "Encinas", "Lucía Encinas", {
    ...withHistory(period("miembro", "2025-08", null)),
    proyectos: 1,
  }),
];

const DEMO_MILESTONES = [
  milestone({
    tipo: "fundacion",
    fecha: "2014-01-01T12:00:00.000Z",
    solo_anio: true,
    titulo: "Nace CSI PRO",
    descripcion:
      "Estudiantes de la Universidad de Sonora abren un espacio para desarrollar software y aprender haciendo.",
  }),
  milestone({
    tipo: "generacion",
    fecha: "2017-01-01T12:00:00.000Z",
    solo_anio: true,
    titulo: "Generación 2017–2024",
    descripcion:
      "Llega una de las generaciones que hicieron crecer el laboratorio.",
    imagen: COVERS.gen2017,
  }),
  milestone({
    tipo: "generacion",
    fecha: "2020-01-01T12:00:00.000Z",
    solo_anio: true,
    titulo: "Generación 2020–2025",
    descripcion:
      "Una nueva generación se suma a los proyectos del laboratorio.",
    imagen: COVERS.gen2020,
  }),
];

const demo = {
  eventos: [
    event({
      tipo: "TALLER",
      titulo: "Taller de Git y GitHub",
      dates: [daysFromNow(9)],
      lugar: "Laboratorio CSI PRO",
      cupos: 30,
      asistentes: 12,
      participantes: demoTeam.slice(0, 2),
      image: COVERS.github,
    }),
    event({
      tipo: "CHARLA",
      titulo: "Introducción a React",
      dates: [daysFromNow(-20)],
      lugar: "Auditorio 5K",
      cupos: 40,
      asistentes: 40,
      participantes: demoTeam.slice(1),
      image: COVERS.gen2020,
    }),
    event({
      tipo: "HACKATHON",
      titulo: "BrainTive 2024",
      dates: [daysFromNow(-60), daysFromNow(-59)],
      lugar: "Edificio 3K",
      cupos: 60,
      asistentes: 48,
      participantes: demoTeam,
      image: COVERS.braintive,
    }),
  ],
  proyectos: [
    project({
      nombre: "Movilidad",
      subtitulo: "Seguimiento de las rutas de transporte universitario.",
      tipo_sistema: "Aplicación Móvil",
      estado: "Activo",
      fecha_inicio: "2025-08-01T12:00:00.000Z",
      cover: COVERS.movilidad,
      logo: COVERS.movilidadLogo,
      color: "#1E40AF",
      participantes: demoTeam,
    }),
    project({
      nombre: "Sitio de CSI PRO",
      subtitulo: "El sitio web del laboratorio.",
      tipo_sistema: "Aplicación Web",
      estado: "Activo",
      fecha_inicio: "2024-02-01T12:00:00.000Z",
      cover: COVERS.gen2020,
      participantes: demoTeam.slice(0, 2),
    }),
    project({
      nombre: "Alfa",
      subtitulo: "Registro de asistencia por código QR.",
      tipo_sistema: "Aplicación Web",
      estado: "Finalizado",
      fecha_inicio: "2023-01-15T12:00:00.000Z",
      fecha_termino: "2023-12-15T12:00:00.000Z",
      cover: COVERS.braintive,
      logo: COVERS.alfa,
      participantes: demoTeam.slice(2),
    }),
  ],
  "miembros/count": { active: 24, graduated: 37, inactive: 5 },
  "proyectos/count": { active: 4, inactive: 2, finished: 9 },
  "equipo-creativo": creativeTeam({
    fotos: [
      media(
        "/creative-team/og-team/og-team-medium.webp",
        800,
        800,
        "Equipo original",
      ),
      media(
        "/creative-team/creative-team-2/creative-team-2-medium.webp",
        800,
        800,
        "Luis y Karla",
      ),
      media(
        "/creative-team/creative-team-vero/verito-medium.webp",
        800,
        800,
        "Verónica",
      ),
      media(
        "/creative-team/creative-team-1/creative-team-1-medium.webp",
        800,
        800,
        "Saúl y Kevin",
      ),
      media(
        "/creative-team/creative-team-karo/karo-medium.webp",
        800,
        800,
        "Karolina",
      ),
    ],
    integrantes: [
      {
        miembro: member("Saúl", "Ramos Laborín", "Saúl Ramos", {
          photo: CUTOUTS.saul,
        }),
        puesto: "Presidente 2023–2025",
        especialidades: ["Líder del equipo", "Full Stack"],
      },
      {
        miembro: member("Karla", "Lerma Molina", "Karla Lerma", {
          photo: CUTOUTS.karla,
        }),
        puesto: "Presidenta 2023–2025",
        especialidades: ["Diseño UX/UI", "Full Stack"],
        color: "orange",
        encuadre: { zoom: 1.15, x: 6, y: 4 },
      },
      {
        miembro: member("Karolina", "Badilla Ramírez", "Karolina Badilla", {
          photo: CUTOUTS.karolina,
        }),
        puesto: "Miembro 2022–2025",
        especialidades: ["Diseño UX/UI", "Full Stack"],
        color: "pink",
        encuadre: { zoom: 1.1, y: 4 },
      },
      {
        miembro: member("Andrés", "Antelo Figueroa", "Andrés Antelo", {
          photo: CUTOUTS.andres,
        }),
        puesto: "Miembro 2023–2025",
        especialidades: ["Diseño UX/UI", "Front End"],
        color: "cyan",
        encuadre: { zoom: 1.6, x: -14, y: -22 },
      },
      {
        miembro: member("Luis Ernesto", "Hernández López", "Luis Hernández", {
          photo: CUTOUTS.luis,
        }),
        puesto: "Miembro 2023–2025",
        especialidades: ["Full Stack"],
        color: "lightPurple",
        encuadre: { zoom: 1.45, x: -5, y: -14 },
      },
      {
        miembro: member("Verónica", "Rodríguez Navarro", "Verónica Rodríguez", {
          photo: CUTOUTS.veronica,
        }),
        puesto: "Presidenta 2025",
        especialidades: ["Diseño UX/UI"],
        color: "red",
        encuadre: { zoom: 1.25, x: -6, y: -10 },
      },
      {
        miembro: member("Kevin", "Ochoa Guerrero", "Kevin Ochoa", {
          photo: CUTOUTS.kevin,
        }),
        puesto: "Presidente 2022–2023",
        especialidades: ["Diseño UX/UI", "Front End"],
        color: "green",
        encuadre: { zoom: 1.6, x: 2, y: -25 },
      },
    ],
  }),
  miembros: demoMembers,
  hitos: DEMO_MILESTONES,
};

// ---------------------------------------------------------------------------
// Worst case: values real editors and real members produce.

const worstTeam = [
  member(
    "María José",
    "de la Cruz y Fernández",
    "María José de la Cruz y Fernández",
  ),
  member("Jo", "", "Jo"),
  member(
    "Christopher Alexander",
    "Montgomery III",
    "Christopher Montgomery III",
  ),
  // The CMS has no file at this path: the avatar 404s.
  member("Seán", "O'Brien-Ó Súilleabháin", "Seán O'Brien", {
    photo: "/media-eliminada/foto-perfil.jpg",
  }),
  member("Aleksandra", "Wiśniewska-Kowalczyk", "Aleksandra Wiśniewska"),
  member("Đặng Thị", "Ngọc Hân", "Ngọc Hân"),
  member("Konstantin", "Oberhauser-Wettstein", "Konstantin Oberhauser"),
  member("Ana", "López", "Ana López"),
  member("Luis", "Hernández", "Luis Hernández"),
  member("Verónica", "Rodríguez", "Verónica Rodríguez"),
  member("Andrés", "Antelo", "Andrés Antelo"),
  member("Karolina", "Badilla", "Karolina Badilla"),
];

const aleksandra = member(
  "Aleksandra",
  "Wiśniewska-Kowalczyk",
  "Aleksandra Wiśniewska",
  { photo: CUTOUTS.karolina },
);
// The Nosotros list. The first twelve (page one, in CMS order) each carry a
// different failure; the rest fill the list enough for a dozen
// pages, as the lab's members add up over the years.
const FIRST_NAMES = [
  "Ana",
  "Luis",
  "Daniela",
  "José",
  "Fernanda",
  "Diego",
  "Valeria",
  "Jesús",
  "Paola",
  "Carlos",
  "Mariana",
  "Jorge",
];
const LAST_NAMES = [
  "García",
  "López",
  "Martínez",
  "Valenzuela",
  "Romero",
  "Encinas",
  "Félix",
  "Durazo",
  "Moreno",
  "Quintero",
  "Navarro",
  "Ibarra",
  "Soto",
];

const worstMembers = [
  // Full legal name as the short name, with lowercase particles: three lines
  // at phone width, clamped to two.
  member(
    "María José",
    "de la Cruz y Fernández",
    "María José de la Cruz y Fernández",
    {
      cargo: { id: 1, nombre: "Coordinadora General" },
      fecha_entrada: "2019-08-15T12:00:00.000Z",
      proyectos: 14,
    },
  ),
  // Two letters, no position, no join date, nothing to count.
  member("Jo", "", "Jo", { fecha_entrada: null }),
  // A long position typed as free text, a suffix, exactly one project.
  member(
    "Christopher Alexander",
    "Montgomery III",
    "Christopher Montgomery III",
    {
      estado: "egresado",
      cargo: "Líder de Desarrollo Frontend y Diseño de Experiencia de Usuario",
      proyectos: 1,
    },
  ),
  // The photo was deleted in the CMS: the URL 404s.
  member("Seán", "O'Brien-Ó Súilleabháin", "Seán O'Brien-Ó Súilleabháin", {
    photo: "/media-eliminada/foto-perfil.jpg",
    eventos: 1,
  }),
  // Hyphenated compound surname, joined last month ("Nuevo" badge).
  member(
    "Aleksandra",
    "Wiśniewska-Kowalczyk",
    "Aleksandra Wiśniewska-Kowalczyk",
    {
      fecha_entrada: daysAgo(30),
      cargo: "Investigación",
      eventos: 1,
    },
  ),
  // Stacked diacritics under a two-line clamp.
  member("Đặng Thị", "Ngọc Hân", "Đặng Thị Ngọc Hân", { proyectos: 2 }),
  // A group photo uploaded as the profile picture.
  member(
    "Konstantin",
    "Oberhauser-Wettstein",
    "Konstantin Oberhauser-Wettstein",
    {
      photo:
        "/landing-hero/gen-2017-2024/miembros-csipro-gen-2017-2024-small.webp",
      photoSize: [1200, 675],
      estado: "inactivo",
    },
  ),
  // One long word: a double surname written without a space.
  member(
    "Maximiliano",
    "Fernández-Villaseñor",
    "Maximiliano Fernández-Villaseñor",
    {
      cargo: { id: 2, nombre: "Infraestructura y DevOps" },
      proyectos: 112,
    },
  ),
  // A leadership cargo with a very long name.
  member("Ximena Guadalupe", "Bustamante Figueroa", "Ximena Bustamante", {
    ...withHistory(
      period("miembro", "2022-01", "2023-06"),
      period("largo", "2023-06", "2025-06"),
      period("desarrollo", "2025-06", null),
    ),
    proyectos: 3,
  }),
  // Led twice in the same cargo, with an unknown start.
  member(
    "Omar",
    "Valdez Ruiz",
    "Omar Valdez",
    withHistory(
      period("miembro", null, "2020-01"),
      period("presidente", "2020-01", "2021-06"),
      period("miembro", "2021-06", "2023-01"),
      period("presidente", "2023-01", "2024-01"),
      period("miembro", "2024-01", null),
    ),
  ),
  // Joined as a leader last month: both badges, and a single cargo.
  member(
    "Emilio",
    "Tapia",
    "Emilio Tapia",
    withHistory(period("vicepresidente", daysAgo(30).slice(0, 7), null)),
  ),
  // Their only listed cargo ended, and it isn't as long as their membership.
  member("Nora", "Félix", "Nora Félix", {
    ...withHistory(period("presidente", "2023-01", "2025-01")),
    fecha_entrada: monthDate("2021-08"),
  }),
  // Left the lab as a leader.
  member("Daniela", "Quijada", "Daniela Quijada", {
    ...withHistory(
      period("miembro", "2018-08", "2019-08"),
      period("vicepresidente", "2019-08", "2021-01"),
    ),
    estado: "egresado",
    fecha_salida: monthDate("2021-01"),
  }),
  // Graduated, but nobody filled in when: not a current leader.
  member("Héctor", "Noriega", "Héctor Noriega", {
    ...withHistory(period("presidente", "2016-08", null)),
    estado: "egresado",
  }),
  // Two members with the same name.
  member("Luis", "Hernández", "Luis Hernández", { proyectos: 2 }),
  member("Luis", "Hernández", "Luis Hernández", {
    estado: "egresado",
    eventos: 3,
  }),
  // A tall screenshot as the photo.
  member("Verónica", "Rodríguez", "Verónica Rodríguez", {
    photoSize: [400, 1600],
    cargo: "",
  }),
  member("Karolina", "Badilla", "Karolina Badilla", { proyectos: 5 }),
  ...Array.from({ length: 140 }, (_, index) => {
    const first = FIRST_NAMES[index % FIRST_NAMES.length];
    const last = LAST_NAMES[(index * 7) % LAST_NAMES.length];
    return member(first, last, `${first} ${last}`, {
      estado: index % 3 === 0 ? "activo" : "egresado",
      fecha_entrada: new Date(
        Date.UTC(2014 + (index % 12), index % 12, 15),
      ).toISOString(),
      proyectos: index % 4,
    });
  }),
];

const WORST_MILESTONES = [
  // Written by a seed script as `new Date("2014-01-01")`: UTC midnight, which
  // is still 2013 in Hermosillo.
  milestone({
    tipo: "fundacion",
    fecha: "2014-01-01T00:00:00.000Z",
    solo_anio: true,
    titulo: "Nace CSI PRO",
    descripcion:
      "Estudiantes de la Universidad de Sonora abren un espacio para desarrollar software y aprender haciendo.",
  }),
  // A whole paragraph pasted from a press release.
  milestone({
    tipo: "generacion",
    fecha: "2017-01-01T12:00:00.000Z",
    solo_anio: true,
    titulo: "Generación 2017–2024",
    descripcion:
      "Llega una de las generaciones que hicieron crecer el laboratorio. Durante siete años, sus integrantes participaron en más de treinta proyectos internos y externos, organizaron los primeros talleres abiertos a toda la universidad, representaron a la Universidad de Sonora en concursos regionales y nacionales de programación, y dejaron las bases del proceso de mentoría que el laboratorio sigue usando hoy con cada generación nueva que llega al CSI PRO.",
    imagen: COVERS.gen2017,
  }),
  // Long official prize name, a link to the news story, and a photo that
  // was deleted.
  milestone({
    tipo: "logro",
    fecha: "2019-05-20T19:00:00.000Z",
    titulo:
      "Primer lugar nacional en el Concurso de Innovación Tecnológica InnovaTecNM 2019, categoría Software y Servicios Digitales",
    descripcion:
      "Con el proyecto Alfa, de registro de asistencia por código QR.",
    imagen: media(
      "/media-eliminada/premio-2019.jpg",
      1200,
      800,
      "Equipo en la premiación",
    ),
    enlace: "https://example.com/noticias/2019/csipro-innovatecnm",
  }),
  // A bare URL in the description.
  milestone({
    tipo: "logro",
    fecha: "2021-03-10T19:00:00.000Z",
    titulo: "Hackathon regional",
    descripcion:
      "Nota completa: https://example.com/noticias/2021/03/csipro-gana-primer-lugar-en-el-hackathon-regional-de-desarrollo-sustentable",
  }),
  // A two-letter title and a one-word description.
  milestone({
    tipo: "logro",
    fecha: "2022-02-01T19:00:00.000Z",
    titulo: "AWS",
    descripcion: "Alianza.",
  }),
  // A tall poster as the photo.
  milestone({
    tipo: "generacion",
    fecha: "2022-08-15T19:00:00.000Z",
    titulo: "Generación 2022",
    descripcion: "Bienvenida a la generación 2022.",
    imagen: media(
      "/creative-team/kevin-ochoa/kevin-ochoa-small.webp",
      400,
      1600,
      "Cartel de bienvenida",
    ),
  }),
  // Several in the same year.
  ...[
    "Feria de Proyectos",
    "Semana de Sistemas",
    "Visita a Hermosillo Tech Hub",
    "Taller con egresados",
  ].map((titulo, index) =>
    milestone({
      tipo: "logro",
      fecha: new Date(Date.UTC(2023, 2 + index * 2, 10, 19)).toISOString(),
      titulo,
      descripcion: "Participación del laboratorio.",
    }),
  ),
];

const worst = {
  eventos: [
    // Long title and type, a place copied from the university's directory,
    // all nine organizers, and more sign-ups than spots.
    event({
      tipo: "Concurso de programación",
      titulo:
        "Taller de Introducción al Desarrollo de Aplicaciones Móviles Multiplataforma con React Native y Expo — Edición Primavera 2027",
      dates: [daysFromNow(12), daysFromNow(13), daysFromNow(14)],
      lugar:
        "Auditorio del Departamento de Ingeniería Industrial, Edificio 5K, Universidad de Sonora, Blvd. Luis Encinas y Rosales s/n",
      cupos: 30,
      asistentes: 34,
      participantes: worstTeam.slice(0, 9),
      image: COVERS.gen2017,
    }),
    // Two-letter title, one spot left, a lowercase type, one organizer
    // whose photo is gone, and a transparent logo as the event image.
    event({
      tipo: "meetup",
      titulo: "IA",
      dates: [daysFromNow(3)],
      lugar: "5K-204",
      cupos: 25,
      asistentes: 24,
      participantes: [worstTeam[3]],
      image: COVERS.alfa,
    }),
    // A title as one unbroken word (a repo name) and an ongoing event.
    event({
      tipo: "HACKATHON",
      titulo: "#HackathonUNISON2026-DesarrolloSustentableYMovilidadUrbana",
      dates: [daysFromNow(-1), daysFromNow(1)],
      lugar: "Por definir",
      cupos: 0,
      participantes: worstTeam.slice(1, 3),
      image: COVERS.braintive,
    }),
    // The same types as above, typed by another editor: "Hackathon" next to
    // "HACKATHON", and "Charla " with the space the CMS keeps.
    event({
      tipo: "Hackathon",
      titulo: "Datatón de Movilidad Urbana",
      dates: [daysFromNow(-120), daysFromNow(-119)],
      lugar: "Edificio 3K",
      cupos: 80,
      asistentes: 71,
      participantes: worstTeam.slice(4, 7),
      image: COVERS.gen2020,
    }),
    // A cover whose file was deleted from the CMS: the record is still
    // there, so the event passes the schema but its image 404s.
    event({
      tipo: "Charla ",
      titulo: "Seguridad en aplicaciones web",
      dates: [daysFromNow(-200)],
      lugar: "Sala de usos múltiples",
      cupos: 50,
      asistentes: 50,
      participantes: worstTeam.slice(7, 8),
      image: media("/media-eliminada/portada-charla.jpg", 1200, 675, ""),
    }),
    ...demo.eventos.slice(1),
  ],
  proyectos: [
    // Longest name, subtitle at the CMS's 100-character limit, longest
    // type, a finished period, twelve members and no logo or color.
    project({
      nombre:
        "Sistema Integral de Gestión de Prácticas Profesionales y Servicio Social para la División de Ingeniería",
      subtitulo:
        "Plataforma para registrar, dar seguimiento y evaluar prácticas profesionales y el servicio social...",
      tipo_sistema: "Aplicación de Escritorio",
      estado: "Finalizado",
      fecha_inicio: "2026-09-01T12:00:00.000Z",
      fecha_termino: "2026-12-01T12:00:00.000Z",
      cover: COVERS.gen2017,
      participantes: worstTeam,
    }),
    // A repo-style name with no spaces, an editor's "-" as the subtitle,
    // one member whose photo is gone, and a pale brand color behind a
    // white logo.
    project({
      nombre: "csipro-sistema-de-seguimiento-de-egresados-v2",
      subtitulo: "-",
      tipo_sistema: "Aplicación Web",
      estado: "Inactivo",
      fecha_inicio: "2026-06-01T12:00:00.000Z",
      cover: COVERS.movilidad,
      logo: COVERS.movilidadLogo,
      color: "#F4F4F5",
      participantes: [worstTeam[3]],
    }),
    // One-letter name and no members at all.
    project({
      nombre: "Q",
      subtitulo: "Cuestionarios.",
      tipo_sistema: "Aplicación Móvil",
      estado: "Activo",
      fecha_inicio: "2026-03-01T12:00:00.000Z",
      cover: media(
        "/creative-team/kevin-ochoa/kevin-ochoa-small.webp",
        400,
        1600,
        "Captura vertical",
      ),
      participantes: [],
    }),
    // The cover's file is gone from storage: the image 404s, with the long
    // alt text editors write for accessibility.
    project({
      nombre: "Seguimiento de egresados",
      subtitulo: "Encuesta anual a egresados.",
      tipo_sistema: "Aplicación Web",
      estado: "Activo",
      fecha_inicio: "2026-02-01T12:00:00.000Z",
      cover: media(
        "/media-eliminada/portada.jpg",
        1200,
        675,
        "Captura de pantalla de la página principal del sistema de seguimiento de egresados, con la gráfica de empleabilidad por generación",
      ),
      participantes: worstTeam.slice(4, 6),
    }),
    ...demo.proyectos,
  ],
  "miembros/count": { active: 1284, graduated: 1, inactive: 0 },
  "proyectos/count": { active: 1, inactive: 0, finished: 0 },
  "equipo-creativo": creativeTeam({
    // Three photos (the arc was drawn with five), one of them a 16:9 group
    // shot cropped square, the same shot added twice, and a deleted file.
    fotos: [
      COVERS.gen2020,
      media("/media-eliminada/foto-grupal.jpg", 800, 800, "Foto del equipo"),
      COVERS.gen2020,
    ],
    integrantes: [
      // Longest name the CMS takes (no limit), a long position, seven
      // specialties.
      {
        miembro: member(
          "María José",
          "de la Cruz y Fernández",
          "María José de la Cruz",
          { photo: CUTOUTS.karla },
        ),
        puesto: "Coordinadora de Diseño de Experiencia de Usuario 2024–2026",
        especialidades: [
          "Diseño UX/UI",
          "Investigación de usuarios",
          "Front End",
          "Accesibilidad",
          "Sistema de diseño",
          "Documentación",
          "Fotografía",
        ],
        color: "orange",
        encuadre: { zoom: 1.15, x: 6, y: 4 },
      },
      // An exchange student with no photo anywhere and no specialties yet.
      {
        miembro: {
          ...member(
            "Christopher Alexander",
            "Montgomery III",
            "Christopher Montgomery",
          ),
          foto: null,
        },
        puesto: "Miembro 2025",
        especialidades: [],
      },
      // A profile photo whose file was deleted from the CMS: it 404s.
      {
        miembro: member("Seán", "O'Brien-Ó Súilleabháin", "Seán O'Brien", {
          photo: "/media-eliminada/foto-perfil.jpg",
        }),
        puesto: "Vicepresidente 2024–2025",
        especialidades: ["Back End", "DevOps/CI-CD/Infraestructura"],
        color: "lightPurple",
      },
      // Short name, no color picked.
      {
        miembro: member("Jo", "Ruiz", "Jo Ruiz", { photo: CUTOUTS.kevin }),
        puesto: "Miembro",
        especialidades: ["Front End"],
        color: null,
        encuadre: { zoom: 1.6, x: 2, y: -25 },
      },
      // Pasted from a spreadsheet with a leading space, no photo.
      {
        miembro: {
          ...member(" Ángel", "Valenzuela Echeverría", "Ángel Valenzuela"),
          foto: null,
        },
        puesto: "Miembro 2024–2025",
        especialidades: ["Full Stack"],
        color: "green",
      },
      // Stacked diacritics; a regular photo with a background instead of a
      // cut-out, set on the card itself.
      {
        miembro: member("Đặng Thị", "Ngọc Hân", "Ngọc Hân"),
        puesto: "Miembro 2025",
        especialidades: ["Diseño UX/UI"],
        foto: COVERS.github,
        color: "cyan",
      },
      // A member deleted from the CMS: the row stays, its member is null.
      { miembro: null, puesto: "Miembro 2023", especialidades: ["Front End"] },
      // The same person added twice, once per term: the CMS now refuses it,
      // and the site shows only the first.
      {
        miembro: aleksandra,
        puesto: "Miembro 2023–2024",
        especialidades: ["Full Stack"],
        color: "pink",
        encuadre: { zoom: 1.1, y: 4 },
      },
      {
        miembro: aleksandra,
        puesto: "Presidenta 2024–2025",
        especialidades: ["Líder del equipo", "Full Stack"],
        color: "red",
        encuadre: { zoom: 1.1, y: 4 },
      },
      {
        miembro: member(
          "Konstantin",
          "Oberhauser-Wettstein",
          "Konstantin Oberhauser",
          { photo: CUTOUTS.luis },
        ),
        puesto: "Miembro 2023–2025",
        especialidades: ["Full Stack"],
        color: "default",
        encuadre: { zoom: 1.45, x: -5, y: -14 },
      },
    ],
  }),
  miembros: worstMembers,
  hitos: WORST_MILESTONES,
};

// ---------------------------------------------------------------------------

const one = {
  eventos: [demo.eventos[0]],
  proyectos: [demo.proyectos[0]],
  "miembros/count": { active: 1, graduated: 1, inactive: 1 },
  "proyectos/count": { active: 1, inactive: 1, finished: 1 },
  "equipo-creativo": creativeTeam({
    fotos: [
      media(
        "/creative-team/og-team/og-team-medium.webp",
        800,
        800,
        "Equipo original",
      ),
    ],
    integrantes: [
      {
        miembro: member("Saúl", "Ramos Laborín", "Saúl Ramos", {
          photo: CUTOUTS.saul,
        }),
        puesto: "Presidente 2023–2025",
        especialidades: ["Líder del equipo", "Full Stack"],
      },
    ],
  }),
  miembros: [demoMembers[0]],
  hitos: [DEMO_MILESTONES[0]],
};

const empty = {
  eventos: [],
  proyectos: [],
  "miembros/count": { active: 0, graduated: 0, inactive: 0 },
  "proyectos/count": { active: 0, inactive: 0, finished: 0 },
  // The global exists but has nothing in it yet.
  "equipo-creativo": creativeTeam({ fotos: [], integrantes: [] }),
  miembros: [],
  hitos: [],
};

// An event saved without dates (the services already plan for it).
const noDates = {
  ...demo,
  eventos: [
    event({
      tipo: "CHARLA",
      titulo: "Charla sin fecha todavía",
      dates: [],
      lugar: "Por definir",
      cupos: 30,
      participantes: demoTeam.slice(0, 1),
      image: COVERS.github,
      createdAt: daysFromNow(0),
    }),
    ...demo.eventos,
  ],
};

// A hundred events and a hundred projects. The events, more than fit on ten
// pages, have the kinds of titles and places the lab really uses. Most are
// past, as in a lab that has run for years.
const MANY_TITLES = [
  "Taller de Git y GitHub",
  "Introducción a React",
  "Charla: Experiencias en prácticas profesionales",
  "Taller de Figma para desarrolladores",
  "Docker desde cero",
  "Pláticas de egresados",
  "Bases de datos con PostgreSQL",
  "Concurso de programación interno",
];
const MANY_TYPES = ["TALLER", "CHARLA", "HACKATHON", "CONCURSO", "MEETUP"];
const MANY_PLACES = ["Laboratorio CSI PRO", "Auditorio 5K", "Edificio 3K"];
const MANY_COVERS = [COVERS.github, COVERS.gen2020, COVERS.braintive];

// A lab with years of projects, so pagination has twelve pages to show.
const MANY_PROJECT_TYPES = [
  "Aplicación Web",
  "Aplicación Móvil",
  "Aplicación de Escritorio",
] as const;
const MANY_PROJECT_STATES = [
  "Activo",
  "Finalizado",
  "Inactivo",
  "Activo",
] as const;
const MANY_PROJECT_COVERS = [
  COVERS.gen2020,
  COVERS.braintive,
  COVERS.movilidad,
];

const manyProjects = Array.from({ length: 100 }, (_, index) => {
  const estado = MANY_PROJECT_STATES[index % MANY_PROJECT_STATES.length];
  const start = new Date(Date.UTC(2019, 0, 15) + index * 25 * DAY);
  return project({
    nombre:
      index % 9 === 0
        ? `Sistema de Gestión Académica y Administrativa, módulo ${index + 1}`
        : `Proyecto ${index + 1}`,
    subtitulo: `Descripción corta del proyecto ${index + 1}.`,
    tipo_sistema: MANY_PROJECT_TYPES[index % MANY_PROJECT_TYPES.length],
    estado,
    fecha_inicio: start.toISOString(),
    fecha_termino:
      estado === "Finalizado"
        ? new Date(start.getTime() + 200 * DAY).toISOString()
        : null,
    cover: MANY_PROJECT_COVERS[index % MANY_PROJECT_COVERS.length],
    participantes: worstTeam.slice(0, index % 6),
  });
});

const many = {
  ...demo,
  proyectos: manyProjects,
  "proyectos/count": { active: 50, inactive: 25, finished: 25 },
  eventos: Array.from({ length: 100 }, (_, index) =>
    event({
      tipo: MANY_TYPES[index % MANY_TYPES.length],
      titulo: `${MANY_TITLES[index % MANY_TITLES.length]} ${Math.floor(index / MANY_TITLES.length) + 1}`,
      dates: [daysFromNow(index < 3 ? 5 + index * 7 : -(index * 14))],
      lugar: MANY_PLACES[index % MANY_PLACES.length],
      cupos: 30,
      asistentes: 10 + (index % 20),
      participantes: demoTeam.slice(0, 1 + (index % 3)),
      image: MANY_COVERS[index % MANY_COVERS.length],
    }),
  ),
};

export const FIXTURES: Record<FixtureSet, Record<FixtureKey, unknown>> = {
  demo,
  worst,
  empty,
  one,
  "no-dates": noDates,
  many,
};
