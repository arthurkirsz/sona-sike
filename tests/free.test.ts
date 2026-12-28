import { describe, expect, it } from 'vitest'
import { lessons } from '../content/lessons'
import { buildFree, isExact, seeded, wordsOf } from '../lib/exercises'
import { spokenParts } from '../lib/text'

describe('pratique libre', () => {
  it('n’utilise que les leçons terminées', () => {
    const done = lessons.slice(0, 3)
    const words = new Set(done.flatMap((l) => l.words))
    for (let seed = 0; seed < 50; seed++) {
      const steps = buildFree(done.map((l) => l.id), true, seeded(seed))
      expect(steps).toHaveLength(10)
      for (const s of steps) {
        if (s.type === 'build') for (const w of s.tiles) expect(words.has(w) || /^[A-Z]/.test(w), w).toBe(true)
        if (s.type === 'translate') expect(new Set(s.options.map((o) => o.fr)).size).toBe(3)
      }
    }
  })
  it('marche dès la première leçon, et reste vide avant', () => {
    expect(buildFree([])).toEqual([])
    expect(buildFree([lessons[0]!.id], true, seeded(1)).length).toBeGreaterThan(3)
  })
  it('ne dicte ni sans son, ni une phrase avec un nom propre', () => {
    const all = lessons.map((l) => l.id)
    for (let seed = 0; seed < 100; seed++) {
      expect(buildFree(all, false, seeded(seed)).some((s) => s.type === 'build' && s.heard)).toBe(false)
      for (const s of buildFree(all, true, seeded(seed))) if (s.type === 'build' && s.heard) expect(s.sentence.tp).not.toMatch(/[A-Z]/)
    }
  })
  it('n’accepte en dictée que la phrase entendue', () => {
    const s = lessons.flatMap((l) => l.sentences).find((x) => x.alts?.length)!
    expect(isExact(s, wordsOf(s.tp))).toBe(true)
    expect(isExact(s, wordsOf(s.alts![0]!))).toBe(false)
  })
})

describe('phrases à dire', () => {
  it('place les pauses à la ponctuation', () => {
    expect(spokenParts('toki! mi pona.')).toEqual([{ word: 'toki', pause: true }, { word: 'mi', pause: false }, { word: 'pona', pause: true }])
  })
  it('se tait plutôt que de sauter un nom', () => {
    expect(spokenParts('mi jan Lina.')).toBeNull()
    expect(spokenParts('')).toBeNull()
  })
})
