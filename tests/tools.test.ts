import { describe, expect, it } from 'vitest'
import { lessons } from '../content/lessons'
import { buildLesson, isRight, seeded, wordsOf } from '../lib/exercises'
import { isValidName, suggestNames } from '../lib/names'
import { cartouche, glyph, toSitelenPona, tokenize } from '../lib/text'

describe('noms', () => {
  it.each(['Sonja', 'Ali', 'Lina', 'Kanse', 'Mewika', 'Tosi', 'Inli', 'Epanja', 'Alan', 'O'])('accepte %s', (n) => expect(isValidName(n)).toBe(true))
  it.each(['Arthur', 'Tina', 'Jin', 'Wolo', 'Anna', 'Inma', 'Mark', 'Ia', '', 'N'])('refuse %s', (n) => expect(isValidName(n)).toBe(false))
  const given = ['Arthur', 'Marie', 'Jean-Pierre', 'Chloé', 'Zoë', 'François', 'Guillaume', 'Hugo', 'Louise', 'Benoît', 'Christophe', 'Titouan', 'Gwenaëlle', 'Aïcha', 'Emma', 'Michael', 'John', 'Elizabeth', 'Christopher', 'Matthew', 'Joy', 'Wyatt', 'Xavier', 'Yuki', 'Björn', 'Siobhan', 'Ng', 'Bob', 'Ian', 'Noah', 'Leah', 'O’Connor', 'Schwarz', 'Iouri', 'Wu', 'Aoife', 'Priya', 'Dwight']
  it.each(given)('propose des noms prononçables pour %s', (n) => {
    for (const lang of ['fr', 'en'] as const) {
      const out = suggestNames(n, lang)
      expect(out.length, `${n} ${lang}`).toBeGreaterThan(0)
      for (const x of out) expect(isValidName(x), x).toBe(true)
    }
  })
  it('ne propose rien pour du vide', () => {
    expect(suggestNames('', 'fr')).toEqual([])
    expect(suggestNames('123 !', 'fr')).toEqual([])
  })
})

describe('sitelen pona', () => {
  it('convertit mots, noms et ponctuation', () => {
    expect(toSitelenPona('mi moku.')).toBe(glyph('mi') + glyph('moku'))
    expect(toSitelenPona('jan Ali')).toBe(`${glyph('jan')}\u{F1990}${cartouche('Ali').map((p) => glyph(p.word)).join('')}\u{F1991}`)
    expect(toSitelenPona('ali')).toBe(glyph('ale'))
  })
  it('signale les mots inconnus', () => {
    expect(tokenize('mi bonjour Ali').map((t) => t.kind)).toEqual(['word', 'other', 'unknown', 'other', 'name'])
  })
  it('écrit chaque lettre par un mot qui commence par elle', () => {
    for (const p of cartouche('Kijetesantakaluwomp')) expect(p.word[0]).toBe(p.letter)
  })
})

describe('exercices', () => {
  it.each(lessons.map((l) => [l.id, l] as const))('%s : exercices cohérents', (_, l) => {
    for (let seed = 1; seed <= 8; seed++) {
      const steps = buildLesson(l, true, seeded(seed))
      for (const w of l.words) expect(steps.findIndex((s) => s.type === 'word' && s.word === w)).toBeGreaterThanOrEqual(0)
      steps.forEach((s, i) => {
        if (s.type === 'meaning') expect(steps.findIndex((x) => x.type === 'word' && x.word === s.word)).toBeLessThan(i)
        if ('word' in s && 'options' in s) {
          expect(new Set(s.options).size).toBe(4)
          expect(s.options).toContain(s.word)
        }
        if (s.type === 'translate') {
          expect(s.options).toHaveLength(3)
          expect(s.options).toContain(s.sentence)
        }
        if (s.type === 'build') {
          const left = [...s.tiles]
          for (const w of wordsOf(s.sentence.tp)) expect(left.splice(left.indexOf(w), 1)).toEqual([w])
          expect(isRight(s.sentence, wordsOf(s.sentence.tp))).toBe(true)
        }
      })
    }
  })
  it('se passe d’écoute quand le son est coupé', () => {
    expect(buildLesson(lessons[3]!, false, seeded(1)).some((s) => s.type === 'listen')).toBe(false)
  })
})
