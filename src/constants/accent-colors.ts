// The site's own accent colors (same family as the `gradient-border` utility).
export const ACCENT_COLORS = [
  "#7145D6",
  "#9870F4",
  "#FF9E45",
  "#00C792",
  "#33C3EF",
  "#F0A1E8",
] as const;

// Picks two different accent colors from a number (an id or an index), so the
// same item always gets the same pair and the server and browser agree.
export const getAccentPair = (seed: number) => {
  const n = ACCENT_COLORS.length;
  const first = seed % n;
  const second = (first + 1 + ((seed * 7) % (n - 1))) % n;
  return [ACCENT_COLORS[first], ACCENT_COLORS[second]] as const;
};

// The 2px corner-to-corner gradient used on member cards and hero photos.
export const accentGradient = (
  seed: number,
  middle = "hsl(var(--surface))",
) => {
  const [color1, color2] = getAccentPair(seed);
  return `linear-gradient(235deg, ${color1}, ${middle} 50%, ${color2})`;
};
