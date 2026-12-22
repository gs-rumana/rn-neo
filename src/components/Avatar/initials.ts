/**
 * One letter as people see it: with its accents or vowel signs, or a whole
 * emoji. Built at run time because Babel turns a literal into a very long
 * expression, and engines without Unicode properties would refuse to parse it.
 */
const LETTER = pattern(
  '^(?:\\p{RI}{2}|.[\\p{M}\\p{EMod}]*(?:\\u200d.[\\p{M}\\p{EMod}]*)*)'
);
const LEADING_PUNCTUATION = pattern('^\\p{P}+');

function pattern(source: string) {
  try {
    return new RegExp(source, 'su');
  } catch {
    return undefined;
  }
}

/** First letters of the first and the last word, such as `AL` for Ada Lovelace. */
export function getInitials(name = '') {
  const words = name
    .split(/\s+/)
    .map((word) =>
      LEADING_PUNCTUATION ? word.replace(LEADING_PUNCTUATION, '') : word
    )
    .filter(Boolean);

  return [words[0], words.length > 1 ? words[words.length - 1] : undefined]
    .map((word = '') => LETTER?.exec(word)?.[0] ?? Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase();
}
