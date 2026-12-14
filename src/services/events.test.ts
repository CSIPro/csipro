import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchAllEvents } from "./events";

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

  it("skips and logs an invalid event instead of hiding them all", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    stubEvents([event("bueno"), event("malo", { lugar: null })]);

    expect(await slugs()).toEqual(["bueno"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("evento malo"));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("lugar"));
  });
});
