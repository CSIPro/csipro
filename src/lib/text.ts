// True when a CMS text field has real content. Editors sometimes type "-" or
// "—" to leave a required field "empty"; those count as missing.
export const hasText = (value: string | null | undefined): value is string =>
  typeof value === "string" && !/^[\s\-–—.·_]*$/.test(value);

// Lowercase and without accents, so a search for "aplicacion" or "saul"
// finds "Aplicación" and "Saúl".
export const normalizeForSearch = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// True when every word of the query appears somewhere in the text.
export const matchesSearch = (text: string, query: string) => {
  const haystack = normalizeForSearch(text);
  return normalizeForSearch(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

// A CMS type in sentence case: "TALKS" → "Talks".
export const toTypeLabel = (type: string) =>
  type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();

// Generational suffixes that aren't anyone's last name.
const NAME_SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv"]);

// The first letter of a text, whole even when it's an emoji or carries an
// accent written as a separate character.
const firstLetter = (word: string) =>
  new Intl.Segmenter("es", { granularity: "grapheme" })
    .segment(word)
    .containing(0)?.segment ?? "";

// Up to two letters for an avatar without a photo: the first and last names'
// initials. "Christopher Montgomery III" → "CM", "Jo" → "J".
export const initials = (name: string) => {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word && !NAME_SUFFIXES.has(word.toLowerCase()));
  if (words.length === 0) return "";

  const first = firstLetter(words[0]);
  const last = words.length > 1 ? firstLetter(words[words.length - 1]) : "";
  return `${first}${last}`.toLocaleUpperCase("es");
};

// Initials from given names and surnames kept apart, the Spanish way: the
// first given name and the first surname. "Luis Ernesto" + "Hernández
// López" → "LH".
export const initialsFromParts = (givenNames: string, surnames: string) =>
  [givenNames, surnames]
    .map((part) => firstLetter(part.trim().split(/\s+/)[0] ?? ""))
    .join("")
    .toLocaleUpperCase("es");

// A name as typed into a form, tidied: no spaces at the ends, one between
// words.
export const tidyName = (...parts: Array<string>) =>
  parts.join(" ").trim().replace(/\s+/g, " ");

// A position and the years it was held, typed together in the CMS, apart:
// "Presidente 2023–2025" → "Presidente" and "2023–2025". Only years at the
// end count, including an open period ("2025–actualidad"). Either part can
// be empty.
export const splitPeriod = (text: string) => {
  const tidy = tidyName(text);
  const years = tidy.match(
    /(?:^|[\s,(])(\d{4}(?:\s*[-–—]\s*(?:\d{4}|\d{2}|actualidad|presente|hoy))?)\)?$/i,
  );
  if (!years) return { position: tidy, years: "" };

  return {
    position: tidy.slice(0, years.index).replace(/[\s,(·:–—-]+$/, ""),
    years: years[1],
  };
};
