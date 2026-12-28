'use client'
import { useSyncExternalStore } from 'react'
import { taughtWords } from '../content/glosses'
import { lessonById, sentenceById, sentenceId } from '../content/lessons'
import { dayKey, getScheduler, Again, Easy, Good, Hard, kindOf, contentOf, newCard, review, tomorrow, unlockedBy, type Card, type Cards, type Grade } from './srs'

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
export type Day = { n: number; ok: number }
export type State = {
  v: 1
  cards: Cards
  lessons: Record<string, number>
  days: Record<string, Day>
  settings: Settings
}

export const KEY = 'sona-sike'
const defaults: Settings = { session: 20, retention: 0.9, production: true, glyphs: true, listening: true, sentences: true, sound: true, theme: 'auto' }
export const empty = (): State => ({ v: 1, cards: {}, lessons: {}, days: {}, settings: { ...defaults } })

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const obj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function readCard(v: unknown): Card | null {
  if (!obj(v)) return null
  const ok = (['state', 'stability', 'stabilityFast', 'difficulty', 'due', 'reps', 'lapses', 'days', 'step'] as const).every((k) => num(v[k]) && (v[k] as number) >= 0)
  if (!ok || v.due === 0 || v.last === 0 || typeof v.status !== 'string' || !(v.last === null || num(v.last))) return null
  const { state, status, stability, stabilityFast, difficulty, due, last, reps, lapses, days, step } = v as Card
  return { state, status, stability, stabilityFast, difficulty, due, last, reps, lapses, days, step }
}
const knownCard = (key: string) =>
  /^[mwsl]:/.test(key) ? taughtWords.includes(contentOf(key)) : key.startsWith('t:') && sentenceById.has(contentOf(key))

/** Lit une sauvegarde ou un fichier importé. Lève une erreur si ce n'en est pas un. */
export function parse(text: string): State {
  const raw: unknown = JSON.parse(text)
  if (!obj(raw) || raw.v !== 1 || !obj(raw.cards) || !obj(raw.lessons)) throw new Error('format')
  const out = empty()
  for (const [k, v] of Object.entries(raw.cards)) {
    const card = readCard(v)
    if (card && knownCard(k)) out.cards[k] = card
  }
  for (const [k, v] of Object.entries(raw.lessons)) if (num(v) && lessonById.has(k)) out.lessons[k] = v
  if (obj(raw.days)) for (const [k, v] of Object.entries(raw.days)) {
    if (/^\d{4}-\d\d-\d\d$/.test(k) && obj(v) && num(v.n) && num(v.ok)) out.days[k] = { n: v.n, ok: v.ok }
  }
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

// État partagé par toute la page, gardé dans localStorage.
const blank = empty()
let state: State | null = null
let saveFailed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())

function load(): State {
  if (state) return state
  try {
    const text = localStorage.getItem(KEY)
    state = text ? parse(text) : empty()
  } catch {
    // Sauvegarde illisible : on la met de côté au lieu de l'écraser.
    try {
      const bad = localStorage.getItem(KEY)
      if (bad) localStorage.setItem(`${KEY}-illisible`, bad)
    } catch {}
    state = empty()
  }
  return state
}
function set(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    saveFailed = false
  } catch {
    saveFailed = true
  }
  emit()
}
if (typeof window !== 'undefined') {
  // Un autre onglet a enregistré : on reprend son état.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) {
      state = null
      emit()
    }
  })
}
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
const never = () => () => {}

export const useStore = () => useSyncExternalStore(subscribe, load, () => blank)
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed, () => false)
/** Faux au premier rendu, avant que la progression locale soit lue. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false)
export const getState = () => load()
export const replaceState = (s: State) => set(s)
export const setSettings = (patch: Partial<Settings>) => set({ ...load(), settings: { ...load().settings, ...patch } })

const REVIEW_SENTENCES = 3

/** Termine une leçon : ses mots, et quelques phrases, entrent dans les révisions. */
export async function finishLesson(id: string, missed: ReadonlySet<string>, now = Date.now(), grade: Grade = Good) {
  const lesson = lessonById.get(id)
  if (!lesson) return
  const s = await getScheduler(load().settings.retention)
  const before = load()
  const cards = { ...before.cards }
  for (const word of lesson.words) {
    const key = `m:${word}`
    if (cards[key]) continue
    // La leçon compte comme première révision, puis tout le monde repasse demain.
    const first = review(s, key, newCard(now), missed.has(word) ? Hard : grade, now)
    cards[key] = { ...first, due: tomorrow(now), days: 1 }
  }
  if (before.settings.sentences) {
    for (const x of lesson.sentences.slice(-REVIEW_SENTENCES)) {
      const key = `t:${sentenceId(x.tp)}`
      cards[key] ??= newCard(tomorrow(now) + 1)
    }
  }
  set({ ...before, cards, lessons: { ...before.lessons, [id]: before.lessons[id] ?? now } })
}

/** Leçon déjà connue : ses mots passent demain en révision, pour vérifier. Renvoie une fonction qui annule. */
export async function skipLesson(id: string, now = Date.now()): Promise<() => void> {
  const before = load()
  await finishLesson(id, new Set(), now, Easy)
  const added = Object.keys(load().cards).filter((k) => !before.cards[k])
  return () => {
    const cur = load()
    const cards = { ...cur.cards }
    for (const k of added) delete cards[k]
    const { [id]: _, ...rest } = cur.lessons
    set({ ...cur, cards, lessons: before.lessons[id] ? cur.lessons : rest })
  }
}

/** Ajoute un mot aux révisions sans passer par sa leçon. */
export function addWord(word: string, now = Date.now()) {
  const s = load()
  if (s.cards[`m:${word}`] || !taughtWords.includes(word)) return
  set({ ...s, cards: { ...s.cards, [`m:${word}`]: newCard(now) } })
}

/** Note une carte. Renvoie une fonction qui annule. */
export async function answer(key: string, grade: Grade, now = Date.now()): Promise<() => void> {
  const s = await getScheduler(load().settings.retention)
  const before = load()
  const card = before.cards[key]
  if (!card) return () => {}
  const after = review(s, key, card, grade, now)
  const cards = { ...before.cards, [key]: after }
  const opened = grade === Again ? null : unlockedBy(key, after, cards, before.settings)
  if (opened) cards[opened] = newCard(tomorrow(now))
  const day = dayKey(now)
  const d = before.days[day] ?? { n: 0, ok: 0 }
  set({ ...before, cards, days: { ...before.days, [day]: { n: d.n + 1, ok: d.ok + (grade === Again ? 0 : 1) } } })
  return () => {
    // On ne défait que cette réponse, pas ce qui a pu changer entre-temps.
    const cur = load()
    const back = { ...cur.cards, [key]: card }
    if (opened) delete back[opened]
    const t = cur.days[day] ?? { n: 1, ok: 0 }
    set({ ...cur, cards: back, days: { ...cur.days, [day]: { n: Math.max(0, t.n - 1), ok: Math.max(0, t.ok - (grade === Again ? 0 : 1)) } } })
  }
}

/** Cartes que les réglages actuels laissent passer. */
export function activeCards(s: State): Cards {
  const { production, glyphs, listening, sentences } = s.settings
  return Object.fromEntries(
    Object.entries(s.cards).filter(([k]) => {
      const kind = kindOf(k)
      return kind === 'm' || (kind === 'w' && production) || (kind === 's' && glyphs) || (kind === 'l' && listening) || (kind === 't' && sentences)
    }),
  )
}
