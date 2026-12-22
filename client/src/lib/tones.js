/* The coloured clays, in the order they get handed out. */
const TONES = ["clay-sky", "clay-peach", "clay-mint", "clay-lilac", "clay-butter", "clay-rose"];

/** The nth colour, going round again after the last. */
export const toneAt = (index) => TONES[index % TONES.length];

/** The same person always gets the same colour. */
export function toneFor(name = "") {
  let sum = 0;
  for (const letter of name) sum = (sum * 31 + letter.charCodeAt(0)) % 9973;
  return toneAt(sum);
}

/** "Vishal Singhal" -> "VS" */
export function initials(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}
