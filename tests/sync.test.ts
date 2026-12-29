import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DAY, newCard, type Card } from '../lib/srs'
import { byDay, empty, merge, parseState, shared, type State } from '../lib/state'
import { Conflict, handleSync, memoryStore } from '../lib/sync-server'

const T = new Date(2026, 0, 5, 12).getTime()
const card = (m: number, reps = 1): Card => ({ ...newCard(T + DAY), last: m, reps, m })
const state = (patch: Partial<State>): State => ({ ...empty(), ...patch })
const auth = `Bearer ${'abcdefghijklm234567nopqrst'.slice(0, 26)}`

describe('fusion', () => {
  const a = state({ cards: { 'm:mi': card(T + 5), 'm:sina': card(T) }, lessons: { li: T }, days: { '2026-01-05/aaaaaa': { n: 4, ok: 3, m: T } }, gone: { 'c:m:pona': T + 9 } })
  const b = state({ cards: { 'm:mi': card(T, 9), 'm:pona': card(T) }, lessons: { e: T + 1 }, days: { '2026-01-05/bbbbbb': { n: 2, ok: 2, m: T } } })
  it('garde tout, et la dernière modification de chaque carte', () => {
    const m = merge(a, b)
    expect(Object.keys(m.cards)).toEqual(['m:mi', 'm:sina'])
    expect(m.cards['m:mi']!.reps).toBe(1)
    expect(Object.keys(m.lessons)).toEqual(['e', 'li'])
    expect(byDay(m)).toEqual({ '2026-01-05': { n: 6, ok: 5 } })
  })
  it('ne dépend ni de l’ordre ni du nombre d’envois', () => {
    const c = state({ cards: { 'm:mi': card(T + 5, 3), 'm:pona': card(T + 20) }, resetAt: T + 1 })
    expect(shared(merge(a, b))).toBe(shared(merge(b, a)))
    expect(shared(merge(merge(a, b), b))).toBe(shared(merge(a, b)))
    expect(shared(merge(merge(a, b), c))).toBe(shared(merge(a, merge(b, c))))
    expect(shared(merge(merge(c, a), b))).toBe(shared(merge(merge(b, a), c)))
  })
  it('un effacement gagne sur ce qui le précède, pas sur ce qui le suit', () => {
    const wiped = merge(state({ resetAt: T + 3 }), a)
    expect(Object.keys(wiped.cards)).toEqual(['m:mi'])
    expect(wiped.lessons).toEqual({})
    expect(wiped.days).toEqual({})
  })
  it('garde une ancienne sauvegarde, sans dates de modification', () => {
    const { m: _, ...old } = card(T)
    const s = parseState({ v: 1, cards: { 'm:mi': old }, lessons: { li: 1 }, days: { '2026-01-05': { n: 1, ok: 1 } } })
    expect(merge(empty(), s).cards['m:mi']).toEqual(old)
    expect(byDay(merge(s, s))['2026-01-05']).toEqual({ n: 1, ok: 1 })
  })
  it('ramène une horloge en avance à maintenant', () => {
    const s = parseState({ v: 1, cards: { 'm:mi': card(T + 999 * DAY) }, lessons: {}, resetAt: T + 999 * DAY }, T)
    expect(s.cards['m:mi']!.m).toBe(T)
    expect(s.resetAt).toBe(T)
  })
})

describe('serveur de synchro', () => {
  let store = memoryStore()
  beforeEach(() => { store = memoryStore() })
  const post = (s: State, create = false, a: string | null = auth) => handleSync({ method: 'POST', auth: a, body: JSON.stringify({ create, state: JSON.parse(shared(s)) }) }, store)
  it('réunit deux appareils sous un même code', async () => {
    expect((await post(state({ cards: { 'm:mi': card(T) } }), true)).status).toBe(200)
    const r = await post(state({ cards: { 'm:sina': card(T) } }))
    expect(Object.keys((r.json.state as State).cards)).toEqual(['m:mi', 'm:sina'])
  })
  it('refuse un code inconnu, absent ou mal formé, et une donnée illisible', async () => {
    expect((await post(empty())).status).toBe(404)
    expect((await post(empty(), true, null)).status).toBe(401)
    expect((await post(empty(), true, 'Bearer ../../etc')).status).toBe(401)
    expect((await handleSync({ method: 'POST', auth, body: '{"state":{}}' }, store)).status).toBe(400)
    expect((await handleSync({ method: 'POST', auth, body: 'x'.repeat(1_000_001) }, store)).status).toBe(413)
  })
  it('ne garde ni le code, ni une donnée étrangère à l’app', async () => {
    const write = vi.spyOn(store, 'write')
    await handleSync({ method: 'POST', auth, body: JSON.stringify({ create: true, state: { v: 1, cards: { 'm:intrus': card(T) }, lessons: {}, secret: 'x' } }) }, store)
    const [path, text] = write.mock.calls[0]!
    expect(path).toMatch(/^sync\/[0-9a-f]{64}\.json$/)
    expect(path + text).not.toContain(auth.slice(7))
    expect(text).not.toMatch(/intrus|secret/)
  })
  it('n’écrit rien quand rien n’a changé, et recommence si un autre appareil passe devant', async () => {
    const write = vi.spyOn(store, 'write')
    await post(state({ cards: { 'm:mi': card(T) } }), true)
    await post(state({ cards: { 'm:mi': card(T) } }))
    expect(write).toHaveBeenCalledTimes(1)
    write.mockRejectedValueOnce(new Conflict())
    expect((await post(state({ cards: { 'm:sina': card(T) } }))).status).toBe(200)
    expect(write).toHaveBeenCalledTimes(3)
  })
  it('supprime la copie, qui ne renaît pas toute seule', async () => {
    await post(empty(), true)
    expect((await handleSync({ method: 'DELETE', auth, body: '' }, store)).status).toBe(200)
    expect((await post(empty())).status).toBe(404)
  })
})
