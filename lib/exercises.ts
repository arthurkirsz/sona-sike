import { gloss } from '../content/glosses'
import { lessons, type Lesson, type Sentence } from '../content/lessons'
import type { Lang } from './langs'

export type Step =
  | { type: 'word'; word: string }
  | { type: 'meaning'; word: string; options: string[] }
  | { type: 'glyph'; word: string; options: string[] }
  | { type: 'listen'; word: string; options: string[] }
  | { type: 'translate'; sentence: Sentence; options: Sentence[] }
  | { type: 'build'; sentence: Sentence; tiles: string[] }

export type Random = () => number
/** Générateur reproductible, pour les tests. */
export function seeded(seed: number): Random {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function shuffle<T>(list: readonly T[], rnd: Random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

/** Mots d'une phrase, sans ponctuation. */
export const wordsOf = (tp: string) => tp.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean)
const norm = (tp: string) => wordsOf(tp).join(' ')
export const isRight = (sentence: Sentence, given: string[]) =>
  [sentence.tp, ...(sentence.alts ?? [])].some((ok) => norm(ok) === given.join(' '))

/** Trois distracteurs dont le sens ne recoupe pas celui du mot. */
export function wordOptions(word: string, pool: string[], rnd: Random): string[] {
  const parts = (w: string) => new Set((['fr', 'en'] as Lang[]).flatMap((l) => gloss(w, l).split(/, /)))
  const mine = parts(word)
  const others = shuffle(pool.filter((w) => w !== word && ![...parts(w)].some((p) => mine.has(p))), rnd)
  return shuffle([word, ...others.slice(0, 3)], rnd)
}

/** Le même exercice, réponses mélangées : on retient le mot, pas sa position. */
export function reshuffle(step: Step, rnd: Random = Math.random): Step {
  if (step.type === 'word') return step
  if (step.type === 'build') return { ...step, tiles: shuffle(step.tiles, rnd) }
  if (step.type === 'translate') return { ...step, options: shuffle(step.options, rnd) }
  return { ...step, options: shuffle(step.options, rnd) }
}

/** Phrases différentes dont les traductions seraient toutes deux acceptables. */
const TOO_CLOSE = [['mi pona', 'mi pilin pona']]
const tooClose = (a: string, b: string) => TOO_CLOSE.some((p) => p.includes(a) && p.includes(b))

export function buildLesson(lesson: Lesson, sound = true, rnd: Random = Math.random): Step[] {
  const index = lessons.findIndex((l) => l.id === lesson.id)
  const known = lessons.slice(0, index + 1).flatMap((l) => l.words)
  const recent = [...lesson.words, ...known.slice(-24).filter((w) => !lesson.words.includes(w))]
  const seen = lessons.slice(0, index + 1).flatMap((l) => l.sentences)
  const steps: Step[] = []

  for (let i = 0; i < lesson.words.length; i += 3) {
    const group = lesson.words.slice(i, i + 3)
    steps.push(...group.map((word): Step => ({ type: 'word', word })))
    steps.push(...shuffle(group, rnd).map((word): Step => ({ type: 'meaning', word, options: wordOptions(word, recent, rnd) })))
  }
  shuffle(lesson.words, rnd).forEach((word, i) =>
    steps.push({ type: sound && i % 2 ? 'listen' : 'glyph', word, options: wordOptions(word, recent, rnd) }),
  )
  lesson.sentences.forEach((sentence, i) => {
    if (sentence.build === false || i % 2 === 0) {
      const others = shuffle(seen.filter((x) => x.fr !== sentence.fr && x.en !== sentence.en && !tooClose(x.tp, sentence.tp)), rnd)
      // Les phrases qui partagent des mots font de meilleurs pièges.
      const mine = new Set(wordsOf(sentence.tp))
      const shared = (x: Sentence) => wordsOf(x.tp).filter((w) => mine.has(w)).length
      others.sort((a, b) => shared(b) - shared(a))
      steps.push({ type: 'translate', sentence, options: shuffle([sentence, ...others.slice(0, 2)], rnd) })
    } else {
      const need = wordsOf(sentence.tp)
      const extra = shuffle(recent.filter((w) => !need.includes(w)), rnd).slice(0, 3)
      steps.push({ type: 'build', sentence, tiles: shuffle([...need, ...extra], rnd) })
    }
  })
  return steps
}
