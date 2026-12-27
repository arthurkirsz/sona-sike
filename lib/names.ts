import type { Lang } from './langs'

const VOWELS = 'aeiou'
const isV = (c: string | undefined) => !!c && VOWELS.includes(c)

/** Un nom respecte-t-il les sons du toki pona ? Syllabes (C)V(n), sans ji, ti, wo, wu, nn ni nm. */
export function isValidName(name: string): boolean {
  const n = name.toLowerCase()
  if (!/^[aeiou]?n?(?:[jklmnpstw][aeiou]n?)*$/.test(n) || !n || n === 'n') return false
  if (/ji|ti|wo|wu|nn|nm/.test(n)) return false
  return /^(?:[jklmnpstw]?[aeiou](?:n(?![aeiou]))?)(?:[jklmnpstw][aeiou](?:n(?![aeiou]))?)*$/.test(n)
}

type Rules = [RegExp, string][]
const french: Rules = [
  [/x$/, ''], [/(?<=[aeiouéèy])[tdsp]$/, ''], [/(?<=[rn])[tds]$/, ''], [/(?<=[^e])e$/, ''], [/er$/, 'e'],
  [/eaux?|aux?/g, 'o'], [/ou/g, 'u'], [/oi/g, 'uwa'], [/ai|ei/g, 'e'], [/oeu|œu|eu/g, 'e'],
  [/ill(?=[aeiou])/g, 'ij'], [/gn/g, 'nj'], [/ch(?=[rl]|ae)/g, 'k'], [/ch/g, 's'], [/gu(?=[eiy])/g, 'k'], [/qu/g, 'k'], [/ge(?=[ao])/g, 's'],
  [/g(?=[eiy])|j/g, 's'], [/c(?=[eiyéè])|ç/g, 's'],
]
const english: Rules = [
  [/(?<=[^aeiou])e$/, ''], [/igh/g, 'ai'], [/augh|ough/g, 'o'], [/ee|ea/g, 'i'], [/oo|ou/g, 'u'], [/(?<=.)ey$|(?<=.)y$|ie$/, 'i'],
  [/ch(?=[rl]|ae)/g, 'k'], [/tch|ch|sh/g, 's'], [/dg/g, 's'], [/g(?=e)/g, 's'], [/j/g, 's'], [/qu/g, 'kw'], [/c(?=[eiy])/g, 's'], [/ck/g, 'k'], [/aw|au/g, 'o'],
]
const common: Rules = [
  [/ph/g, 'p'], [/th/g, 't'], [/sch/g, 's'], [/h/g, ''], [/x/g, 'ks'], [/[cqg]/g, 'k'], [/b/g, 'p'], [/f/g, 'p'], [/v/g, 'w'],
  [/d/g, 't'], [/z/g, 's'], [/r/g, 'l'], [/y(?=[aeiou])/g, 'j'], [/y/g, 'i'],
]

function sounds(raw: string, lang: Lang): string {
  let n = raw.toLowerCase().trim().replace(/œ/g, 'oe').replace(/æ/g, 'e').replace(/ß/g, 's').replace(/ł/g, 'l').replace(/ø/g, 'o')
  // Le tréma sépare deux voyelles ; la cédille compte avant qu'on retire les accents.
  n = n.replace(/([aeou])ï/g, '$1ji').replace(/([aeiou])ë/g, '$1je').replace(/ç/g, 's').replace(/ñ/g, 'nj')
  n = n.replace(/[éèê]/g, 'E').normalize('NFD').replace(/\p{M}/gu, '')
  for (const [from, to] of lang === 'fr' ? french : english) n = n.replace(from, to)
  n = n.toLowerCase()
  for (const [from, to] of common) n = n.replace(from, to)
  return n.replace(/[^aeijklmnopstuw]/g, '').replace(/(.)\1+/g, '$1')
}

/** Dernières retouches : hiatus et syllabes interdites. */
function legal(name: string): string {
  let n = name.replace(/([aeiou])m(?![aeiou])/g, '$1n')
  for (let i = 0; i < 6 && !isValidName(n); i++) {
    n = n.replace(/ti/g, 'si').replace(/ji/g, 'i').replace(/w([ou])/g, '$1').replace(/n+(?=[nm])/g, '').replace(/([aeiou])\1+/g, '$1')
    // Entre deux voyelles, on glisse j ou w, selon ce que la langue permet.
    n = n.replace(/([aeiou])(?=([aeiou]))/g, (v: string, _: string, next: string) =>
      v + (next === 'i' ? 'w' : next === 'o' || next === 'u' || v === 'i' || v === 'e' ? 'j' : 'w'))
  }
  return n
}

/** Consonnes en trop : soit on les retire, soit on les appuie sur une voyelle. */
function fit(n: string, mode: 'drop' | 'echo'): string {
  let out = ''
  for (let i = 0; i < n.length; i++) {
    const c = n[i]!
    if (isV(c) || isV(n[i + 1])) { out += c; continue }
    if ((c === 'n' || c === 'm') && isV(out.at(-1))) { out += 'n'; continue }
    if (mode === 'echo' || !out) {
      const before = [...out].reverse().find(isV)
      const after = [...n.slice(i + 1)].find(isV)
      const v = (out ? before : after) ?? after ?? before ?? 'a'
      out += c + (c === 't' && v === 'i' ? 'e' : c === 'w' && (v === 'o' || v === 'u') ? 'a' : c === 'j' && v === 'i' ? 'e' : v)
    }
  }
  return out
}

/** Propose des noms adaptés aux sons du toki pona, du plus proche au plus court. */
export function suggestNames(raw: string, lang: Lang): string[] {
  const words = raw.split(/[\s'’-]+/).filter(Boolean)
  const make = (mode: 'drop' | 'echo') => legal(words.map((w) => fit(sounds(w, lang), mode)).join(''))
  const full = make('echo')
  const short = make('drop')
  const noTail = full.length > 4 && !full.endsWith('n') ? full.slice(0, -2) : ''
  const list = [short, noTail, full].filter((n) => n && isValidName(n))
  return [...new Set(list)].map((n) => n[0]!.toUpperCase() + n.slice(1))
}
