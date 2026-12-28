import { beforeAll, describe, expect, it } from 'vitest'
import { Again, DAY, Easy, getScheduler, Good, grades, LEARN_AHEAD, MINUTE, newCard, preview, queue, recall, review, dayKey, tomorrow, strength, unlockedBy, type Card } from '../lib/srs'

const T0 = new Date(2026, 0, 5, 12).getTime()
let s: Awaited<ReturnType<typeof getScheduler>>
beforeAll(async () => void (s = await getScheduler(0.9, false)))
const run = (gs: number[]) => {
  let c: Card = newCard(T0), now = T0
  const gaps: number[] = []
  for (const g of gs) {
    c = review(s, 'm:toki', c, g as typeof Good, now)
    gaps.push((c.due - now) / DAY)
    now = c.due
  }
  return { c, gaps }
}

describe('planification', () => {
  it('espace de plus en plus une carte réussie', () => {
    const { gaps } = run([Good, Good, Good, Good, Good])
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]!).toBeGreaterThan(gaps[i - 1]!)
  })
  it('borne les premiers intervalles, même avec Facile', () => {
    const { gaps } = run([Easy, Easy, Easy])
    expect(gaps[0]).toBeLessThanOrEqual(1.5)
    expect(gaps[1]).toBeLessThanOrEqual(6)
    expect(gaps[2]).toBeLessThanOrEqual(18)
  })
  it('ne dépasse jamais deux ans', () => {
    expect(Math.max(...run(Array(12).fill(Easy)).gaps)).toBeLessThanOrEqual(731)
  })
  it('ramène une carte ratée dans la séance', () => {
    const { c } = run([Good, Good, Good])
    const failed = review(s, 'm:toki', c, Again, c.due)
    expect(failed.due - c.due).toBeLessThanOrEqual(LEARN_AHEAD)
    expect(failed.lapses).toBe(1)
  })
  it('ordonne les quatre notes', () => {
    const { c } = run([Good, Good, Good])
    const p = preview(s, 'm:toki', c, c.due)
    const dues = grades.map((g) => p[g]!.due)
    expect([...dues].sort((a, b) => a - b)).toEqual(dues)
    expect(new Set(dues).size).toBe(4)
  })
  it('survit à un passage par JSON', () => {
    const { c } = run([Good, Good, Again, Good])
    const copy = JSON.parse(JSON.stringify(c)) as Card
    expect(review(s, 'm:toki', copy, Good, c.due)).toEqual(review(s, 'm:toki', c, Good, c.due))
  })
  it('estime un souvenir qui s’efface', () => {
    const { c } = run([Good, Good])
    expect(recall(s, c, c.last!)).toBeGreaterThan(0.98)
    expect(recall(s, c, c.last! + 60 * DAY)).toBeLessThan(recall(s, c, c.last! + 5 * DAY))
    expect(recall(s, newCard(T0), T0)).toBe(0)
  })
})

describe('file de révision', () => {
  it('prend les cartes dues, la plus en retard d’abord, sans répéter un mot', () => {
    const at = (due: number) => newCard(due)
    const cards = { 'm:toki': at(T0 - 5), 'w:toki': at(T0 - 9), 'm:pona': at(T0 - 7), 'm:jan': at(T0 + MINUTE) }
    expect(queue(cards, T0)).toEqual(['w:toki', 'm:pona'])
    expect(queue(cards, T0, 1)).toEqual(['w:toki'])
  })
})

describe('ouverture des cartes', () => {
  const ok = { ...newCard(T0), reps: 2, state: 2 }
  const on = { production: true, glyphs: true, listening: true }
  it('suit l’ordre sens, mot, glyphe', () => {
    expect(unlockedBy('m:toki', ok, {}, on)).toBe('w:toki')
    expect(unlockedBy('w:toki', ok, { 'w:toki': ok }, on)).toBe('s:toki')
    expect(unlockedBy('s:toki', ok, {}, on)).toBe('l:toki')
    expect(unlockedBy('l:toki', ok, {}, on)).toBeNull()
    expect(unlockedBy('t:mi moku', ok, {}, on)).toBeNull()
  })
  it('attend une deuxième réussite et respecte les réglages', () => {
    expect(unlockedBy('m:toki', { ...ok, reps: 1 }, {}, on)).toBeNull()
    expect(unlockedBy('m:toki', ok, {}, { production: false, glyphs: true, listening: true })).toBe('s:toki')
    expect(unlockedBy('m:toki', ok, {}, { production: false, glyphs: false, listening: false })).toBeNull()
    expect(unlockedBy('w:toki', ok, {}, { production: true, glyphs: false, listening: true })).toBe('l:toki')
    expect(unlockedBy('m:toki', ok, { 'w:toki': ok }, on)).toBeNull()
  })
})

describe('jours', () => {
  it('compte 2 h du matin dans la veille', () => {
    expect(dayKey(new Date(2026, 0, 6, 2).getTime())).toBe('2026-01-05')
    expect(dayKey(new Date(2026, 0, 6, 5).getTime())).toBe('2026-01-06')
  })
  it('place demain après maintenant', () => {
    expect(tomorrow(T0)).toBeGreaterThan(T0)
    expect(tomorrow(T0) - T0).toBeLessThan(DAY)
  })
  it('gradue la solidité', () => {
    expect(strength({}, 'toki')).toBe(0)
    expect(strength({ 'm:toki': newCard(0) }, 'toki')).toBe(1)
    expect(strength({ 'm:toki': { ...newCard(0), state: 2, reps: 5, stability: 100 } }, 'toki')).toBe(4)
  })
})
