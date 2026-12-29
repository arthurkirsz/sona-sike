'use client'
import { useSyncExternalStore } from 'react'
import { taughtWords } from '../content/glosses'
import { lessonById, lessons, sentenceId } from '../content/lessons'
import { empty, parse, type Settings, type State } from './state'
import { dayKey, getScheduler, Again, Easy, Good, Hard, kindOf, LEARN_AHEAD, newCard, review, tomorrow, unlockedBy, type Card, type Cards, type Grade } from './srs'

export * from './state'
export const KEY = 'sona-sike'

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
export const subscribe = (f: () => void) => {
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
/** Efface tout. La date part en synchro, pour que les autres appareils effacent aussi. */
export const reset = (now = Date.now()) => set({ ...empty(), resetAt: now, settings: load().settings })

/** Six lettres propres à ce navigateur, pour compter ses réponses à part. */
let device = ''
function deviceId(): string {
  if (device) return device
  try { device = localStorage.getItem(`${KEY}-appareil`) ?? '' } catch {}
  if (!/^[a-z0-9]{6}$/.test(device)) {
    device = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => (b % 36).toString(36)).join('')
    try { localStorage.setItem(`${KEY}-appareil`, device) } catch {}
  }
  return device
}
const fresh = (due: number, now: number): Card => ({ ...newCard(due), m: now })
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
    cards[key] = { ...first, due: tomorrow(now), days: 1, m: now }
  }
  if (before.settings.sentences) {
    for (const x of lesson.sentences.slice(-REVIEW_SENTENCES)) {
      const key = `t:${sentenceId(x.tp)}`
      cards[key] ??= fresh(tomorrow(now) + 1, now)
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
    const at = Math.max(Date.now(), now)
    const gone = { ...cur.gone, ...Object.fromEntries([...added.map((k) => `c:${k}`), ...(before.lessons[id] ? [] : [`l:${id}`])].map((k) => [k, at])) }
    set({ ...cur, cards, gone, lessons: before.lessons[id] ? cur.lessons : rest })
  }
}

/** Ajoute un mot aux révisions sans passer par sa leçon. */
export function addWord(word: string, now = Date.now()) {
  const s = load()
  if (s.cards[`m:${word}`] || !taughtWords.includes(word)) return
  set({ ...s, cards: { ...s.cards, [`m:${word}`]: fresh(now, now) } })
}

/** Mots pas encore commencés, dans l'ordre des leçons. */
export const wordsLeft = (s: State) => lessons.flatMap((l) => l.words).filter((w) => !s.cards[`m:${w}`])
/** Fait entrer les prochains mots dans l'entraînement, à voir tout de suite. */
export function learnNew(count: number, now = Date.now()) {
  const s = load()
  // Une milliseconde d'écart garde l'ordre des leçons.
  const cards = Object.fromEntries(wordsLeft(s).slice(0, count).map((w, i, all) => [`m:${w}`, fresh(now - all.length + i, now)]))
  set({ ...s, cards: { ...s.cards, ...cards } })
}

/** Carte vue avant sa date : une réussite ne prouve rien et ne change pas son rythme. */
export const isEarly = (card: Card, now: number) => card.due > now + LEARN_AHEAD

/** Note une carte. Renvoie une fonction qui annule. */
export async function answer(key: string, grade: Grade, now = Date.now()): Promise<() => void> {
  const s = await getScheduler(load().settings.retention)
  const before = load()
  const card = before.cards[key]
  if (!card) return () => {}
  const kept = grade !== Again && isEarly(card, now)
  const after = kept ? card : { ...review(s, key, card, grade, now), m: now }
  const cards = { ...before.cards, [key]: after }
  const opened = grade === Again || kept ? null : unlockedBy(key, after, cards, before.settings)
  if (opened) cards[opened] = fresh(tomorrow(now), now)
  const day = `${dayKey(now)}/${deviceId()}`
  const d = before.days[day] ?? { n: 0, ok: 0 }
  set({ ...before, cards, days: { ...before.days, [day]: { n: d.n + 1, ok: d.ok + (grade === Again ? 0 : 1), m: now } } })
  return () => {
    // On ne défait que cette réponse, pas ce qui a pu changer entre-temps.
    const cur = load()
    const at = Math.max(Date.now(), now + 1)
    const back = { ...cur.cards, [key]: kept ? card : { ...card, m: at } }
    if (opened) delete back[opened]
    const t = cur.days[day] ?? { n: 1, ok: 0 }
    set({ ...cur, cards: back, gone: opened ? { ...cur.gone, [`c:${opened}`]: at } : cur.gone, days: { ...cur.days, [day]: { n: Math.max(0, t.n - 1), ok: Math.max(0, t.ok - (grade === Again ? 0 : 1)), m: at } } })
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
