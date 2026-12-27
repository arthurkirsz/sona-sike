import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import words from '../data/words.json'
import { gloss, glyphHint, taughtWords } from '../content/glosses'
import { allSentences, lessons, sentenceById } from '../content/lessons'
import { texts } from '../content/texts'
import { isRight, wordsOf } from '../lib/exercises'
import { isValidName } from '../lib/names'

const isName = (w: string) => /^[A-Z]/.test(w)
const knownAfter = (i: number) => new Set(lessons.slice(0, i + 1).flatMap((l) => l.words))
const common = words.filter((w) => w.usage !== 'uncommon').map((w) => w.id).sort()

describe('contenu', () => {
  it('enseigne chaque mot courant, une seule fois', () => {
    const taught = lessons.flatMap((l) => l.words)
    expect([...taught].sort()).toEqual(common)
    expect(new Set(taught).size).toBe(taught.length)
  })
  it('donne une glose et une image à chaque mot, dans les deux langues', () => {
    expect([...taughtWords].sort()).toEqual(common)
    for (const w of taughtWords) for (const l of ['fr', 'en'] as const) {
      expect(gloss(w, l), w).toBeTruthy()
      expect(glyphHint(w, l), w).toBeTruthy()
    }
  })
  it('fournit un enregistrement pour chaque mot', () => {
    for (const w of words) expect(existsSync(`public/kalama/${w.id}.mp3`), w.id).toBe(true)
  })
  it.each(lessons.map((l, i) => [l.id, i] as const))('%s : n’emploie que des mots déjà vus', (_, i) => {
    const known = knownAfter(i)
    const l = lessons[i]!
    for (const x of [...l.sentences.flatMap((s) => [s.tp, ...(s.alts ?? [])]), ...l.notes.flatMap((n) => n.examples.map((e) => e.tp))]) {
      const unknown = wordsOf(x).filter((w) => !isName(w) && !known.has(w))
      expect(unknown, x).toEqual([])
    }
  })
  it.each(texts.map((t) => [t.id, t] as const))('texte %s : lisible après sa leçon', (_, t) => {
    const i = lessons.findIndex((l) => l.id === t.after)
    expect(i).toBeGreaterThanOrEqual(0)
    const known = knownAfter(i)
    for (const line of t.lines) expect(wordsOf(line.tp).filter((w) => !isName(w) && !known.has(w)), line.tp).toEqual([])
  })
  it('emploie chaque mot dans au moins une phrase, sauf unpa', () => {
    const used = new Set(allSentences.flatMap((s) => wordsOf(s.tp)))
    expect(taughtWords.filter((w) => !used.has(w))).toEqual(['unpa'])
  })
  it('a des phrases et des traductions sans doublon', () => {
    expect(sentenceById.size).toBe(allSentences.length)
    for (const l of ['fr', 'en'] as const) expect(new Set(allSentences.map((s) => s[l])).size, l).toBe(allSentences.length)
  })
  it('respecte quelques règles de grammaire', () => {
    const all = [...allSentences.flatMap((s) => [s.tp, ...(s.alts ?? [])]), ...lessons.flatMap((l) => l.notes.flatMap((n) => n.examples.map((e) => e.tp))), ...texts.flatMap((t) => t.lines.map((l) => l.tp))]
    for (const tp of all) {
      for (const clause of tp.split(/[.!?:,“”]| la /)) {
        expect(clause.trim(), tp).not.toMatch(/^(mi|sina) li\b/)
        expect(clause.trim(), tp).not.toMatch(/\bpi [a-zA-Z]+( (li|e|o|lon|tawa|tan)\b|$)/)
        expect(clause.trim(), tp).not.toMatch(/\b(li|e|pi)$/)
      }
      for (const w of wordsOf(tp).filter(isName)) expect(isValidName(w), w).toBe(true)
    }
  })
  it('garde hors ligne toutes les leçons et tous les textes', () => {
    const sw = readFileSync('public/sw.js', 'utf8')
    for (const { id } of [...lessons, ...texts]) expect(sw, id).toContain(`'${id}'`)
  })
  it('accepte les variantes prévues et refuse le reste', () => {
    const s = allSentences.find((x) => x.tp === 'mi en sina li pali')!
    expect(isRight(s, ['sina', 'en', 'mi', 'li', 'pali'])).toBe(true)
    expect(isRight(s, ['mi', 'en', 'sina', 'pali'])).toBe(false)
  })
})
