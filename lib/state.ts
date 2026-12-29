import { taughtWords } from '../content/glosses'
import { lessonById, sentenceById } from '../content/lessons'
import { contentOf, type Card, type Cards } from './srs'

// La progression, sans navigateur ni React : le serveur de synchro s'en sert aussi.

export type Settings = {
  session: number
  retention: number
  production: boolean
  glyphs: boolean
  listening: boolean
  sentences: boolean
  sound: boolean
  theme: 'auto' | 'light' | 'dark'
}
/** Réponses d'un jour. La clé est « jour/appareil » : deux appareils s'additionnent sans se compter deux fois. */
export type Day = { n: number; ok: number; m?: number }
export type State = {
  v: 1
  cards: Cards
  lessons: Record<string, number>
  days: Record<string, Day>
  /** Ce qui a été retiré, et quand : sans cette trace, un autre appareil le ramènerait. */
  gone: Record<string, number>
  resetAt: number
  settings: Settings
}

const defaults: Settings = { session: 20, retention: 0.9, production: true, glyphs: true, listening: true, sentences: true, sound: true, theme: 'auto' }
export const empty = (): State => ({ v: 1, cards: {}, lessons: {}, days: {}, gone: {}, resetAt: 0, settings: { ...defaults } })

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const obj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function readCard(v: unknown, now: number): Card | null {
  if (!obj(v)) return null
  const ok = (['state', 'stability', 'stabilityFast', 'difficulty', 'due', 'reps', 'lapses', 'days', 'step'] as const).every((k) => num(v[k]) && (v[k] as number) >= 0)
  if (!ok || v.due === 0 || v.last === 0 || typeof v.status !== 'string' || v.status.length > 20 || !(v.last === null || num(v.last))) return null
  const { state, status, stability, stabilityFast, difficulty, due, last, reps, lapses, days, step } = v as Card
  return { state, status, stability, stabilityFast, difficulty, due, last, reps, lapses, days, step, ...(num(v.m) && v.m > 0 ? { m: Math.min(v.m, now) } : {}) }
}
const knownCard = (key: string) =>
  /^[mwsl]:/.test(key) ? taughtWords.includes(contentOf(key)) : key.startsWith('t:') && sentenceById.has(contentOf(key))
const knownGone = (key: string) => (key.startsWith('c:') ? knownCard(key.slice(2)) : key.startsWith('l:') && lessonById.has(key.slice(2)))
const MAX_DAYS = 5000

/**
 * Lit une sauvegarde, un fichier importé ou un envoi. Lève une erreur si ce n'en est pas un.
 * Une date de modification à venir (horloge déréglée) est ramenée à maintenant, sinon elle gagnerait toujours.
 */
export function parseState(raw: unknown, now = Date.now()): State {
  if (!obj(raw) || raw.v !== 1 || !obj(raw.cards) || !obj(raw.lessons)) throw new Error('format')
  const out = empty()
  for (const [k, v] of Object.entries(raw.cards)) {
    const card = knownCard(k) ? readCard(v, now) : null
    if (card) out.cards[k] = card
  }
  for (const [k, v] of Object.entries(raw.lessons)) if (num(v) && lessonById.has(k)) out.lessons[k] = Math.min(v, now)
  if (obj(raw.days)) for (const [k, v] of Object.entries(raw.days).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, MAX_DAYS)) {
    if (/^\d{4}-\d\d-\d\d(\/[a-z0-9]{6})?$/.test(k) && obj(v) && num(v.n) && num(v.ok)) out.days[k] = { n: v.n, ok: v.ok, ...(num(v.m) ? { m: Math.min(v.m, now) } : {}) }
  }
  if (obj(raw.gone)) for (const [k, v] of Object.entries(raw.gone)) if (num(v) && knownGone(k)) out.gone[k] = Math.min(v, now)
  if (num(raw.resetAt) && raw.resetAt > 0) out.resetAt = Math.min(raw.resetAt, now)
  if (obj(raw.settings)) {
    const r = raw.settings
    const s = out.settings
    if (num(r.session) && r.session >= 5 && r.session <= 200) s.session = r.session
    if (num(r.retention) && r.retention >= 0.8 && r.retention <= 0.95) s.retention = r.retention
    for (const k of ['production', 'glyphs', 'listening', 'sentences', 'sound'] as const) if (typeof r[k] === 'boolean') s[k] = r[k]
    if (r.theme === 'light' || r.theme === 'dark' || r.theme === 'auto') s.theme = r.theme
  }
  return out
}
export const parse = (text: string): State => parseState(JSON.parse(text))

const sorted = <T>(o: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)))
const stamp = (c: Card) => c.m ?? c.last ?? 0
const newest = (a: Card, b: Card): Card => {
  const d = stamp(a) - stamp(b) || a.reps - b.reps || a.due - b.due || (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)
  return d >= 0 ? a : b
}
function union<T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T, keep: (k: string, v: T) => boolean = () => true): Record<string, T> {
  const out: Record<string, T> = {}
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const v = k in a ? (k in b ? pick(a[k]!, b[k]!) : a[k]!) : b[k]!
    if (keep(k, v)) out[k] = v
  }
  return sorted(out)
}

/**
 * Réunit deux progressions sans rien perdre : pour chaque carte, la dernière modification l'emporte.
 * L'ordre et la répétition ne changent rien au résultat. Les réglages restent ceux de `a`.
 */
export function merge(a: State, b: State): State {
  const resetAt = Math.max(a.resetAt, b.resetAt)
  const gone = union(a.gone, b.gone, Math.max, (_, at) => at > resetAt)
  const alive = (key: string, at: number) => {
    const limit = Math.max(resetAt, gone[key] ?? 0)
    return limit === 0 || at > limit
  }
  return {
    v: 1, resetAt, gone,
    cards: union(a.cards, b.cards, newest, (k, c) => alive(`c:${k}`, stamp(c))),
    lessons: union(a.lessons, b.lessons, Math.max, (k, at) => alive(`l:${k}`, at)),
    days: union(a.days, b.days, (x, y) => ((x.m ?? 0) - (y.m ?? 0) || x.n - y.n || x.ok - y.ok) >= 0 ? x : y, (_, d) => alive('', d.m ?? 0)),
    settings: a.settings,
  }
}

/** Ce qui part en ligne : tout sauf les réglages, propres à chaque appareil. Même contenu, même texte. */
export const shared = (s: State): string => {
  const { v, cards, lessons, days, gone, resetAt } = merge(s, s)
  return JSON.stringify({ v, cards, lessons, days, gone, resetAt })
}

/** Réponses par jour, tous appareils réunis. */
export function byDay(s: State): Record<string, { n: number; ok: number }> {
  const out: Record<string, { n: number; ok: number }> = {}
  for (const [k, d] of Object.entries(s.days)) {
    const t = (out[k.slice(0, 10)] ??= { n: 0, ok: 0 })
    t.n += d.n
    t.ok += d.ok
  }
  return out
}
