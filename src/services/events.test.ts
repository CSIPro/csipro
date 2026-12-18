import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchAllEvents, fetchFilteredEvents } from "./events";

const now = "2026-01-01T00:00:00.000Z";

const media = {
  id: 1,
  alt: "Foto",
  filename: "foto.webp",
  mimeType: "image/webp",
  filesize: 1000,
  width: 800,
  height: 800,
  url: "/api/media/file/foto.webp",
  createdAt: now,
  updatedAt: now,
};

const event = (slug: string, overrides = {}) => ({
  id: 1,
  tipo: "Taller",
  titulo: slug,
  slug,
  fechas_horas: [{ id: "a", fecha_hora: now }],
  descripcion: null,
  asistentes: [],
  requisitos: [],
  publicaciones: [],
  lugar: "Laboratorio",
  duracion: 60,
  cupos: 20,
  participantes: [],
  imagen_principal: media,
  imagenes_secundarias: [],
  createdAt: now,
  updatedAt: now,
  ...overrides,
});

const stubEvents = (docs: Array<unknown>) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        totalDocs: docs.length,
        limit: 100,
        page: 1,
        pagingCounter: 1,
        hasPrevPage: false,
        hasNextPage: false,
        prevPage: null,
        nextPage: null,
        docs,
      }),
    ),
  );

const slugs = async () => (await fetchAllEvents())?.map(({ slug }) => slug);

describe("fetchAllEvents", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("accepts attendees without expediente and posts with a full social network", async () => {
    stubEvents([
      event("taller", {
        asistentes: [
          {
            id: "a",
            nombre: "Ana",
            apellido: "Paz",
            email: "ana@example.com",
            expediente: null,
          },
        ],
        publicaciones: [
          {
            id: "p",
            link: "https://example.com",
            titulo_publicacion: "Anuncio",
            red_social: {
              id: 3,
              nombre: "Instagram",
              logo: media,
              logo_monocromatico: media,
            },
          },
        ],
      }),
    ]);

    expect(await slugs()).toEqual(["taller"]);
  });

  it("asks the CMS for every event, not one page of them", async () => {
    stubEvents([event("taller")]);
    await fetchAllEvents();

    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.searchParams.get("pagination")).toBe("false");
    expect(url.searchParams.has("limit")).toBe(false);
  });

  it("reads the events from a response without paging fields", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ docs: [event("taller")] })),
    );

    expect(await slugs()).toEqual(["taller"]);
  });

  it("skips and logs an invalid event instead of hiding them all", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    stubEvents([event("bueno"), event("malo", { lugar: null })]);

    expect(await slugs()).toEqual(["bueno"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("evento malo"));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("lugar"));
  });
});

const DAY = 24 * 60 * 60 * 1000;
const at = (days: number) =>
  new Date(Date.parse(now) + days * DAY).toISOString();
const dated = (slug: string, days: Array<number>, overrides = {}) =>
  event(slug, {
    fechas_horas: days.map((day, index) => ({
      id: `${slug}-${index}`,
      fecha_hora: at(day),
    })),
    ...overrides,
  });

const page = (query: Partial<Parameters<typeof fetchFilteredEvents>[0]> = {}) =>
  fetchFilteredEvents({ page: 1, perPage: 50, ...query });

describe("fetchFilteredEvents", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("lists upcoming events soonest first, then past ones newest first", async () => {
    vi.useFakeTimers({ now: Date.parse(now), toFake: ["Date"] });
    stubEvents([
      dated("pasado-viejo", [-60]),
      dated("lejano", [30]),
      dated("sin-fecha", []),
      dated("pasado-reciente", [-5]),
      dated("en-curso", [-1, 1]),
      dated("pronto", [3]),
    ]);

    expect((await page()).docs.map(({ slug }) => slug)).toEqual([
      "en-curso",
      "pronto",
      "lejano",
      "sin-fecha",
      "pasado-reciente",
      "pasado-viejo",
    ]);
    expect(
      (await page({ sort: "antiguos" })).docs.map(({ slug }) => slug),
    ).toEqual([
      "pasado-viejo",
      "pasado-reciente",
      // By when it was created, which is now.
      "sin-fecha",
      "en-curso",
      "pronto",
      "lejano",
    ]);
  });

  it("counts an event without dates as upcoming", async () => {
    vi.useFakeTimers({ now: Date.parse(now), toFake: ["Date"] });
    stubEvents([dated("sin-fecha", []), dated("pasado", [-5])]);

    expect((await page()).counts).toMatchObject({
      proximos: 1,
      finalizados: 1,
    });
  });

  it("treats types that differ only in case or spaces as one", async () => {
    stubEvents([
      dated("a", [1], { tipo: "HACKATHON" }),
      dated("b", [2], { tipo: "Hackathon" }),
      dated("c", [3], { tipo: "Charla " }),
      dated("d", [4], { tipo: "CHARLA" }),
    ]);

    const all = await page();
    expect(all.types).toEqual([
      { type: "HACKATHON", count: 2 },
      { type: "Charla", count: 2 },
    ]);

    const charlas = await page({ types: ["charla"] });
    expect(charlas.docs.map(({ slug }) => slug).sort()).toEqual(["c", "d"]);
  });
});
