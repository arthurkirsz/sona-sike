import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Again, Good, tomorrow, type Cards } from '../lib/srs'
import { lessons } from '../content/lessons'

const T0 = new Date(2026, 0, 5, 12).getTime()
const mem = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) })

const bare = (cards: Cards) => Object.fromEntries(Object.entries(cards).map(([k, { m: _, ...c }]) => [k, c]))
let store: typeof import('../lib/store')
beforeEach(async () => {
  mem.clear()
  vi.resetModules()
  store = await import('../lib/store')
})

describe('progression', () => {
  it('fait entrer une leçon dans les révisions du lendemain', async () => {
    await store.finishLesson('mi-en-sina', new Set(['moku']), T0)
    const s = store.getState()
    expect(Object.keys(s.cards).filter((k) => k.startsWith('m:'))).toHaveLength(6)
    expect(Object.keys(s.cards).filter((k) => k.startsWith('t:'))).toHaveLength(3)
    expect(Object.values(s.cards).every((c) => c.due >= tomorrow(T0))).toBe(true)
    expect(s.cards['m:moku']!.stability).toBeLessThan(s.cards['m:mi']!.stability)
  })
  it('refaire une leçon ne remet rien à zéro', async () => {
    await store.finishLesson('mi-en-sina', new Set(), T0)
    const day2 = tomorrow(T0)
    await store.answer('m:mi', Good, day2)
    const before = store.getState().cards
    await store.finishLesson('mi-en-sina', new Set(['mi']), day2)
    expect(store.getState().cards).toEqual(before)
  })
  it('annule une réponse, y compris la carte qu’elle avait ouverte', async () => {
    await store.finishLesson('mi-en-sina', new Set(), T0)
    const before = store.getState().cards
    const undo = await store.answer('m:mi', Good, tomorrow(T0))
    expect(store.getState().cards['w:mi']).toBeDefined()
    undo()
    expect(bare(store.getState().cards)).toEqual(bare(before))
    expect(Object.values(store.getState().days)[0]).toMatchObject({ n: 0, ok: 0 })
  })
  it('compte les réussites et les oublis', async () => {
    await store.finishLesson('mi-en-sina', new Set(), T0)
    await store.answer('m:mi', Good, tomorrow(T0))
    await store.answer('m:sina', Again, tomorrow(T0))
    expect(Object.values(store.getState().days)[0]).toMatchObject({ n: 2, ok: 1 })
  })
})

describe('sauvegarde', () => {
  it('relit exactement ce qu’elle a écrit', async () => {
    for (const l of lessons) await store.finishLesson(l.id, new Set(), T0)
    expect(store.parse(mem.get(store.KEY)!)).toEqual(store.getState())
  })
  it('refuse un fichier étranger et écarte les cartes abîmées', () => {
    expect(() => store.parse('{"bonjour":1}')).toThrow()
    expect(() => store.parse('pas du json')).toThrow()
    const s = store.parse(JSON.stringify({ v: 1, lessons: { nope: 1 }, cards: { 'm:mi': { due: 'x' }, 'm:inconnu': {}, __proto__: {} }, settings: { session: -4, theme: 'rose' } }))
    expect(s).toEqual(store.empty())
  })
  it('passe une leçon déjà connue, et sait revenir en arrière', async () => {
    store.addWord('mi', T0)
    const before = store.getState()
    const undo = await store.skipLesson('mi-en-sina', T0)
    expect(store.getState().lessons['mi-en-sina']).toBe(T0)
    expect(store.getState().cards['m:pona']!.due).toBe(tomorrow(T0))
    undo()
    expect(store.getState().cards).toEqual(before.cards)
    expect(store.getState().lessons).toEqual(before.lessons)
  })
  it('garde les cartes d’écoute et active ce réglage pour les anciennes sauvegardes', () => {
    store.addWord('mi', T0)
    const s = store.getState()
    const { listening: _, ...old } = s.settings
    const back = store.parse(JSON.stringify({ ...s, cards: { ...s.cards, 'l:mi': s.cards['m:mi'] }, settings: old }))
    expect(back.cards['l:mi']).toBeDefined()
    expect(back.settings.listening).toBe(true)
  })
  it('apprend de nouveaux mots tout de suite, dans l’ordre des leçons', () => {
    store.addWord('sina', T0)
    store.learnNew(5, T0)
    const cards = store.getState().cards
    expect(Object.keys(cards)).toHaveLength(6)
    expect(cards['m:mi']!.due).toBeLessThan(T0)
    store.learnNew(500, T0)
    expect(store.wordsLeft(store.getState())).toEqual([])
  })
  it('en avance, une réussite ne change rien et un oubli compte', async () => {
    await store.finishLesson('mi-en-sina', new Set(), T0)
    const before = store.getState().cards
    await store.answer('m:mi', Good, T0 + 1000)
    expect(store.getState().cards).toEqual(before)
    await store.answer('m:mi', Again, T0 + 2000)
    expect(store.getState().cards['m:mi']!.due).toBeLessThan(T0 + 3_600_000)
  })
  it('met de côté une sauvegarde illisible au lieu de l’écraser', () => {
    mem.set(store.KEY, '{cassé')
    expect(store.getState()).toEqual(store.empty())
    expect(mem.get(`${store.KEY}-illisible`)).toBe('{cassé')
  })
})
