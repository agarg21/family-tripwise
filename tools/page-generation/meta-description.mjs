// Meta descriptions (Rhea picks 2026-12-07 row 3): Google cuts snippets near 155-160 characters,
// so every generated description stays at or under META_MAX, answer or family-of-4 figure first.
// tools/seo-qa.mjs fails any page over 160.
export const META_MAX = 155;

const len = (s) => [...s].length;

/** Cuts plain text to max characters at a word boundary, ending with "…" when cut. */
export function capMeta(text, max = META_MAX) {
  const t = String(text).replace(/\s+/g, " ").trim();
  if (len(t) <= max) return t;
  const chars = [...t].slice(0, max - 1).join("");
  // Prefer ending at a clause break (", " or "; ") so a half-clause never changes the meaning; else at a word.
  const clause = Math.max(chars.lastIndexOf(", "), chars.lastIndexOf("; "));
  const end = clause >= Math.floor(max * 0.6) ? clause : Math.max(chars.lastIndexOf(" "), 1);
  const cut = chars.slice(0, end).replace(/[\s,;:.\-–—(]+$/, "");
  return `${cut}…`;
}

/**
 * Builds a description from sentences in priority order: the first always shows (capped if alone it is too long);
 * each later one is kept only if the whole still fits. Kept sentences stay in the order given.
 */
export function fitMeta(sentences, max = META_MAX) {
  const parts = sentences.map((s) => String(s ?? "").replace(/\s+/g, " ").trim()).filter(Boolean)
    .map((s) => (/[.!?…]$/.test(s) ? s : `${s}.`));
  if (!parts.length) return "";
  let out = capMeta(parts[0], max);
  for (const p of parts.slice(1)) if (len(`${out} ${p}`) <= max) out = `${out} ${p}`;
  return out;
}
