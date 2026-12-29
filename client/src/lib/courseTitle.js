const SMALL_WORDS = new Set('a an and as at but by for from in into nor of on or the to via vs with'.split(' '));
const ACRONYMS = new Set('AI AIDS CAD EU GIS GPS HIV ICT IOT IT OOP RNA DNA UK UML UN USA'.split(' '));
const ROMAN = /^(?=.)X{0,2}(IX|IV|V?I{0,3})$/;
const ORDINAL = /^\d+(ST|ND|RD|TH)$/;
const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’]*/gu;

/**
 * A course title as people read it: one in ALL CAPS gets title case, any other stays as it is (D-049). Only for showing:
 * never send or save what it returns.
 */
export function showCourseTitle(title) {
  if (title !== title.toUpperCase()) return title;
  const last = [...title.matchAll(WORD)].at(-1)?.index;
  return title.replace(WORD, (word, index) => {
    if (ORDINAL.test(word)) return word.toLowerCase();
    if (/\p{N}/u.test(word) || ROMAN.test(word) || ACRONYMS.has(word)) return word;
    if (word.length > 1 && !/[^BCDFGHJKLMNPQRSTVWXZ]/.test(word)) return word; // no vowels, like SQL
    const startsPart = index === 0 || /[:(–—]\s*$|\s-\s*$/.test(title.slice(0, index));
    const lower = word.toLowerCase();
    if (SMALL_WORDS.has(lower) && !startsPart && index !== last) return lower;
    return word[0] + lower.slice(1);
  });
}
