import 'server-only'
import words from '../data/words.json'
import definitions from '../data/definitions.json'
import notes from '../data/notes.json'
import { gloss } from '../content/glosses'
import type { Lang } from './langs'

type Definitions = Record<string, { name: string; locale: string; dir: string; defs: Record<string, string> }>
const defs = definitions as Definitions
export type Word = (typeof words)[number]
export const allWords = words
export const wordById = new Map(words.map((w) => [w.id, w]))
export const definition = (id: string, lang: Lang) => defs[lang]?.defs[id] ?? defs.en!.defs[id] ?? ''
export const isTranslated = (id: string, lang: Lang) => Boolean(defs[lang]?.defs[id])
export const noteOf = (id: string, lang: Lang) => (notes as Record<string, Record<string, { etymology: string; commentary: string }>>)[lang]?.[id]
/** Glose courte, ou début de la définition pour les mots rares sans leçon. */
export const shortOf = (id: string, lang: Lang) => gloss(id, lang) || definition(id, lang).split(/[;,]/)[0]!.trim()
export const otherLanguages = (id: string, lang: Lang) =>
  Object.entries(defs).filter(([l, d]) => l !== lang && d.defs[id]).map(([l, d]) => ({ id: l, name: d.name, locale: d.locale, dir: d.dir, text: d.defs[id]! })).sort((a, b) => a.name.localeCompare(b.name))
