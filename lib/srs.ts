import { DefaultScheduler, Rating, type Grade } from 'ts-fsrs'

/**
 * Répétition espacée, sans interface ni stockage.
 *
 * Une carte est identifiée par « type:contenu » :
 *   m:toki  mot → sens       w:toki  sens → mot
 *   s:toki  glyphe → mot     l:toki  enregistrement → sens
 *   t:mi moku  phrase → sens
 * m arrive avec la leçon. w s'ouvre quand m est retenu un autre jour, puis s, puis l.
 */
export type Kind = 'm' | 'w' | 's' | 'l' | 't'
export type Card = {
  state: number
  status: string
  stability: number
  stabilityFast: number
  difficulty: number
  due: number
  last: number | null
  reps: number
  lapses: number
  days: number
  step: number
  /** Dernière modification, pour départager deux appareils. */
  m?: number
}
export type Cards = Record<string, Card>
export type { Grade }
export const Again = Rating.Again as Grade
export const Hard = Rating.Hard as Grade
export const Good = Rating.Good as Grade
export const Easy = Rating.Easy as Grade
export const grades = [Again, Hard, Good, Easy] as const

export const MINUTE = 60_000
export const DAY = 86_400_000
/** Une carte ratée revient dans la même séance si elle est due d'ici là. */
export const LEARN_AHEAD = 20 * MINUTE
/** Un mot vu une fois n'est pas su : on borne les premiers intervalles (en jours). */
const RAMP = [1, 4, 12, 35, 90, 200]
/** La borne suit la note, sinon Difficile, Su et Facile donneraient le même délai. */
const CAP_BY_GRADE: Record<number, number> = { 1: 1, 2: 0.5, 3: 1, 4: 1.5 }

const make = (desiredRetention: number, enableFuzz: boolean) =>
  DefaultScheduler({
    version: 'FSRS-7',
    desiredRetention,
    enableFuzz,
    maximumInterval: 730,
    learningSteps: ['1m', '10m'],
    relearningSteps: ['10m'],
    // Sans cela, FSRS-7 renvoie une carte oubliée à plusieurs heures : on veut la revoir dans la séance.
    allowModelOverride: false,
  })
type Scheduler = Awaited<ReturnType<typeof make>>
type StoredCard = Parameters<Scheduler['review']>[0]['card']
const cache = new Map<string, Promise<Scheduler>>()
export function getScheduler(retention: number, fuzz = true): Promise<Scheduler> {
  const key = `${retention}/${fuzz}`
  let made = cache.get(key)
  if (!made) {
    made = Promise.resolve(make(retention, fuzz))
    cache.set(key, made)
  }
  return made
}

export const kindOf = (key: string) => key[0] as Kind
export const contentOf = (key: string) => key.slice(2)

export const newCard = (due: number): Card => ({
  state: 0, status: 'new', stability: 0, stabilityFast: 0, difficulty: 0, due, last: null, reps: 0, lapses: 0, days: 0, step: 0,
})

const inflate = (key: string, c: Card) =>
  ({
    cardId: key,
    state: c.state,
    scheduleStatus: c.status,
    stability: c.stability,
    stabilityFast: c.stabilityFast,
    difficulty: c.difficulty,
    dueAt: new Date(c.due),
    lastReviewAt: c.last === null ? null : new Date(c.last),
    reps: c.reps,
    lapses: c.lapses,
    scheduledDays: c.days,
    learningStep: c.step,
  }) as unknown as StoredCard

function deflate(raw: unknown, before: Card, grade: Grade, now: number): Card {
  const r = raw as {
    state: number; scheduleStatus: string; stability: number; stabilityFast: number; difficulty: number
    dueAt: Date; reps: number; lapses: number; scheduledDays: number; learningStep: number
  }
  const cap = Math.max(1, (RAMP[before.reps] ?? Infinity) * CAP_BY_GRADE[grade]!)
  const due = Math.min(r.dueAt.getTime(), now + cap * DAY)
  return {
    state: r.state, status: r.scheduleStatus, stability: r.stability, stabilityFast: r.stabilityFast, difficulty: r.difficulty,
    due, last: now, reps: r.reps, lapses: r.lapses, days: Math.min(r.scheduledDays, cap), step: r.learningStep,
  }
}

export function review(s: Scheduler, key: string, card: Card, grade: Grade, now: number): Card {
  return deflate(s.review({ card: inflate(key, card), grade, now: new Date(now) }).card, card, grade, now)
}

/** Ce que donnerait chaque note, pour l'afficher sur les boutons. */
export const preview = (s: Scheduler, key: string, card: Card, now: number): Record<number, Card> =>
  Object.fromEntries(grades.map((g) => [g, review(s, key, card, g, now)]))

/** Probabilité de s'en souvenir maintenant, entre 0 et 1. */
export function recall(s: Scheduler, card: Card, now: number): number {
  if (card.last === null) return 0
  return s.model.forgettingCurve(card, Math.max(0, now - card.last) / DAY)
}

/** Début du jour local suivant : les nouvelles cartes attendent une nuit. */
export function tomorrow(now: number): number {
  const d = new Date(now)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 4).getTime()
}
/** Clé du jour local. La journée se termine à 4 h, pour les couche-tard. */
export function dayKey(now: number): string {
  const d = new Date(now - 4 * 3_600_000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Cartes à voir maintenant, de la plus en retard à la plus récente.
 * Un même mot n'apparaît qu'une fois : ses autres cartes donneraient la réponse.
 */
export function queue(cards: Cards, now: number, limit = Infinity): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  const due = Object.keys(cards).filter((k) => cards[k]!.due <= now).sort((a, b) => cards[a]!.due - cards[b]!.due || a.localeCompare(b))
  for (const key of due) {
    if (out.length >= limit) break
    if (seen.has(contentOf(key))) continue
    seen.add(contentOf(key))
    out.push(key)
  }
  return out
}

/** Entraînement en avance : au hasard parmi les cartes les plus fragiles. */
export function earlyQueue(cards: Cards, limit: number, rnd: () => number = Math.random): string[] {
  const weakest = queue(cards, Infinity).sort((a, b) => cards[a]!.stability - cards[b]!.stability).slice(0, limit * 3)
  return weakest.map((k) => [rnd(), k] as const).sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, k]) => k)
}

export type Unlocks = { production: boolean; glyphs: boolean; listening: boolean }
/** Carte ouverte par une réussite, ou null. */
export function unlockedBy(key: string, after: Card, cards: Cards, on: Unlocks): string | null {
  const kind = kindOf(key)
  if (kind === 't' || after.reps < 2 || after.state !== 2) return null
  const wanted = { m: true, w: on.production, s: on.glyphs, l: on.listening }
  const order = ['m', 'w', 's', 'l'] as const
  const next = order.slice(order.indexOf(kind) + 1).find((k) => wanted[k])
  const opened = next && `${next}:${contentOf(key)}`
  return opened && !cards[opened] ? opened : null
}

/** Solidité d'un mot, de 0 (inconnu) à 4 (ancré), d'après sa carte la mieux sue. */
export function strength(cards: Cards, word: string): 0 | 1 | 2 | 3 | 4 {
  const card = cards[`m:${word}`]
  if (!card) return 0
  if (card.state !== 2 || card.reps < 2) return 1
  return card.stability < 14 ? 2 : card.stability < 60 ? 3 : 4
}
