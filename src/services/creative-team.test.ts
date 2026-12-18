import { afterEach, describe, expect, it, vi } from "vitest";

import {
  FALLBACK_CREATIVE_TEAM,
  FALLBACK_TEAM_PHOTOS,
} from "@/constants/creative-team";

import { fetchCreativeTeam } from "./creative-team";

const media = (id: number, alt: string) => ({
  id,
  alt,
  filename: `foto-${id}.webp`,
  mimeType: "image/webp",
  filesize: 1000,
  width: 800,
  height: 800,
  url: `/api/media/file/foto-${id}.webp`,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  sizes: {
    thumbnail: {
      width: null,
      height: null,
      mimeType: null,
      filesize: null,
      filename: null,
      url: null,
    },
    small: {
      width: null,
      height: null,
      mimeType: null,
      filesize: null,
      filename: null,
      url: null,
    },
    medium: {
      width: 600,
      height: 600,
      mimeType: "image/webp",
      filesize: 500,
      filename: `foto-${id}-medium.webp`,
      url: `/api/media/file/foto-${id}-medium.webp`,
    },
    large: {
      width: null,
      height: null,
      mimeType: null,
      filesize: null,
      filename: null,
      url: null,
    },
    hero: {
      width: null,
      height: null,
      mimeType: null,
      filesize: null,
      filename: null,
      url: null,
    },
  },
});

const respond = (status: number, body?: unknown) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
    }),
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe("fetchCreativeTeam", () => {
  it("uses the hand-written page while the CMS doesn't have the global", async () => {
    respond(404);
    const team = await fetchCreativeTeam();
    expect(team.photos).toEqual(FALLBACK_TEAM_PHOTOS);
    expect(team.members.map((m) => m.name)).toEqual(
      FALLBACK_CREATIVE_TEAM.map((m) => m.name),
    );
  });

  it("uses the hand-written page when the CMS can't be reached", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const team = await fetchCreativeTeam();
    expect(team.photos).toEqual(FALLBACK_TEAM_PHOTOS);
    expect(team.members).toHaveLength(FALLBACK_CREATIVE_TEAM.length);
  });

  it("maps the CMS photos and members", async () => {
    respond(200, {
      fotos: [{ imagen: media(1, "Equipo en el lab") }, { imagen: null }],
      integrantes: [
        {
          miembro: {
            id: 7,
            nombres: "Ana",
            apellidos: "López",
            slug: "ana-lopez",
            foto: media(2, "Foto de perfil de Ana"),
          },
          puesto: "Presidencia 2025",
          especialidades: ["Diseño UX/UI"],
          foto: null,
          color: "cyan",
          encuadre: { zoom: 1.2, x: null, y: -10 },
        },
        // A member deleted from the CMS is skipped.
        { miembro: null, puesto: "Miembro", especialidades: null },
      ],
    });

    const team = await fetchCreativeTeam();

    expect(team.photos).toHaveLength(1);
    expect(team.photos[0]).toMatchObject({
      name: "media-1",
      alt: "Equipo en el lab",
    });
    expect(team.photos[0].src).toMatch(/foto-1-medium\.webp$/);

    expect(team.members).toHaveLength(1);
    expect(team.members[0]).toMatchObject({
      name: "Ana López",
      slug: "ana-lopez",
      period: "Presidencia 2025",
      specialties: ["Diseño UX/UI"],
      variant: "cyan",
      alt: "Foto de perfil de Ana",
      framing: { zoom: 1.2, x: undefined, y: -10 },
    });
    // Without a card photo, the profile photo is used.
    expect(team.members[0].photoUrl).toMatch(/foto-2-medium\.webp$/);
  });

  it("shows each member once and tidies their name", async () => {
    const ana = {
      id: 7,
      nombres: " Ana  María",
      apellidos: "López ",
      slug: "ana-lopez",
      foto: null,
    };
    respond(200, {
      fotos: [
        { id: "a", imagen: media(1, "Equipo") },
        { id: "b", imagen: media(1, "Equipo") },
      ],
      integrantes: [
        { miembro: ana, puesto: "Miembro 2023–2024" },
        { miembro: ana, puesto: "Presidencia 2024–2025" },
      ],
    });

    const team = await fetchCreativeTeam();

    // The same image twice gets two photos with different names.
    expect(team.photos.map((photo) => photo.name)).toEqual([
      "foto-a",
      "foto-b",
    ]);
    expect(team.members).toHaveLength(1);
    expect(team.members[0]).toMatchObject({
      name: "Ana María López",
      initials: "AL",
      period: "Miembro 2023–2024",
    });
  });

  it("skips only the entries it can't read", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const svg = { ...media(3, "Logo"), width: null, height: null };
    respond(200, {
      fotos: [{ imagen: svg }, { imagen: media(1, "Equipo en el lab") }],
      integrantes: [
        {
          miembro: {
            id: 7,
            nombres: "Ana",
            apellidos: "López",
            slug: "ana-lopez",
            foto: svg,
          },
          puesto: "Presidencia 2025",
        },
        { miembro: { id: 8 }, puesto: "Miembro" },
      ],
    });

    const team = await fetchCreativeTeam();

    expect(team.photos.map((photo) => photo.alt)).toEqual(["Equipo en el lab"]);
    expect(team.members.map((member) => member.name)).toEqual(["Ana López"]);
    // Her profile photo can't be read, so the card has none.
    expect(team.members[0].photoUrl).toBeUndefined();
  });

  it("falls back per part when only one of them is filled in", async () => {
    respond(200, { fotos: [], integrantes: null });
    const team = await fetchCreativeTeam();
    expect(team.photos).toEqual(FALLBACK_TEAM_PHOTOS);
    expect(team.members).toHaveLength(FALLBACK_CREATIVE_TEAM.length);
  });
});
