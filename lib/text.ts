import words from '../data/words.json'

/** Conversion du toki pona en sitelen pona (points de code UCSUR). */
const codes = new Map(words.map((w) => [w.id, String.fromCodePoint(parseInt(w.ucsur, 16))]))
codes.set('ali', codes.get('ale')!)
const CARTOUCHE_OPEN = '\u{F1990}'
const CARTOUCHE_CLOSE = '\u{F1991}'

export const isWord = (w: string) => codes.has(w)
export const glyph = (word: string) => codes.get(word) ?? ''
export const wordIds = words.map((w) => w.id)

export type Token = { text: string; kind: 'word' | 'name' | 'unknown' | 'other' }
export function tokenize(text: string): Token[] {
  return (text.match(/[\p{L}\p{M}]+|[^\p{L}\p{M}]+/gu) ?? []).map((t) => {
    if (!/\p{L}/u.test(t)) return { text: t, kind: 'other' }
    if (isWord(t)) return { text: t, kind: 'word' }
    if (/^\p{Lu}/u.test(t)) return { text: t, kind: 'name' }
    return { text: t, kind: 'unknown' }
  })
}

// Mots qu'on préfère pour écrire une lettre : reconnaissables et plaisants.
const forLetter: Record<string, string[]> = {
  a: ['a', 'ale', 'alasa', 'awen', 'ante', 'akesi'], e: ['esun', 'en', 'e'], i: ['ijo', 'ilo', 'insa', 'ike'],
  j: ['jan', 'jelo', 'jo'], k: ['kala', 'kasi', 'kon', 'kili', 'kulupu', 'kijetesantakalu'], l: ['lili', 'laso', 'lipu', 'lukin', 'linja', 'loje', 'luka'],
  m: ['mun', 'ma', 'musi', 'moku', 'mama', 'mi'], n: ['nimi', 'nasin', 'nena', 'noka', 'nasa'], o: ['olin', 'ona', 'open', 'o'],
  p: ['pona', 'pilin', 'pan', 'pipi', 'pali'], s: ['suno', 'sona', 'soweli', 'sike', 'suwi', 'sewi', 'sitelen'], t: ['toki', 'telo', 'tomo', 'tenpo', 'tawa'],
  u: ['uta', 'utala', 'unpa'], w: ['waso', 'wawa', 'walo', 'wan', 'wile'],
}
export const letterWords = (letter: string) => (forLetter[letter.toLowerCase()] ?? []).filter((w) => w !== 'unpa')

/** Un nom s'écrit dans un cartouche : chaque glyphe vaut la première lettre de son mot. */
export function cartouche(name: string, picks: number[] = []): { letter: string; word: string }[] {
  const used = new Map<string, number>()
  return [...name.toLowerCase()].flatMap((letter, i) => {
    const options = letterWords(letter)
    if (!options.length) return []
    const auto = used.get(letter) ?? 0
    used.set(letter, auto + 1)
    return [{ letter, word: options[(auto + (picks[i] ?? 0)) % options.length]! }]
  })
}
export const cartoucheText = (parts: { word: string }[]) =>
  parts.length ? CARTOUCHE_OPEN + parts.map((p) => glyph(p.word)).join('') + CARTOUCHE_CLOSE : ''

export function toSitelenPona(text: string): string {
  return tokenize(text)
    .map((t) => {
      if (t.kind === 'word') return glyph(t.text)
      if (t.kind === 'name') return cartoucheText(cartouche(t.text))
      if (t.kind === 'other') return /\n/.test(t.text) ? '\n' : /[.!?:;]/.test(t.text) ? '\u3000' : ''
      return ''
    })
    .join('')
    .replace(/\u3000$/, '')
}

/** Mots à dire et pauses, ou null si la phrase contient un nom ou un mot sans enregistrement. */
export function spokenParts(tp: string): { word: string; pause: boolean }[] | null {
  const parts: { word: string; pause: boolean }[] = []
  for (const tok of tokenize(tp)) {
    if (tok.kind === 'word') parts.push({ word: tok.text, pause: false })
    else if (tok.kind === 'name' || /[A-Za-z]/.test(tok.text)) return null
    else if (/[.,:;!?]/.test(tok.text) && parts.length) parts.at(-1)!.pause = true
  }
  return parts.length ? parts : null
}
