'use client'
import { useSyncExternalStore } from 'react'
import { getState, KEY, merge, parseState, replaceState, shared, subscribe as onProgress } from './store'

// Synchro par code : à l'ouverture, au retour sur l'app ou du réseau, et peu après chaque changement.
const CONF = `${KEY}-synchro`
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567'
const DELAY = 2500

export type SyncStatus = 'off' | 'busy' | 'ok' | 'offline' | 'error' | 'gone'
/** `create` : le document n'existe pas encore en ligne. */
type Conf = { code: string; at: number | null; create?: boolean }
type View = { code: string | null; at: number | null; status: SyncStatus }

export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(26)), (b) => ALPHABET[b % 32]).join('')
export const groupCode = (code: string) => code.match(/.{1,4}/g)!.join(' ')
/** Code recopié à la main : espaces, tirets et majuscules sont libres ; 0, 1 et 8 n'existent pas dans un code. */
export function readCode(text: string): string | null {
  const code = text.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/0/g, 'o').replace(/1/g, 'l').replace(/8/g, 'b')
  return /^[a-z2-7]{26}$/.test(code) ? code : null
}

const none: View = { code: null, at: null, status: 'off' }
let conf: Conf | null | undefined
let view: View = none
const listeners = new Set<() => void>()
function readConf(): Conf | null {
  if (conf !== undefined) return conf
  conf = null
  try {
    const c = JSON.parse(localStorage.getItem(CONF) ?? 'null') as Conf | null
    if (c && /^[a-z2-7]{26}$/.test(c.code)) conf = c
  } catch {}
  view = conf ? { code: conf.code, at: conf.at, status: conf.at ? 'ok' : 'busy' } : none
  return conf
}
function keep(next: Conf | null, status: SyncStatus) {
  conf = next
  try {
    if (next) localStorage.setItem(CONF, JSON.stringify(next))
    else localStorage.removeItem(CONF)
  } catch {}
  show(status)
}
function show(status: SyncStatus) {
  view = { code: conf?.code ?? null, at: conf?.at ?? null, status }
  listeners.forEach((f) => f())
}
const subscribe = (f: () => void) => { listeners.add(f); return () => void listeners.delete(f) }
export const useSync = () => useSyncExternalStore(subscribe, () => { readConf(); return view }, () => none)

const call = (method: string, code: string, body?: unknown) =>
  fetch('/api/sync', { method, cache: 'no-store', headers: { Authorization: `Bearer ${code}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })

/** Envoie la progression, reçoit la version réunie et l'ajoute à celle d'ici, qui a pu avancer entre-temps. */
async function exchange(code: string, create: boolean): Promise<number> {
  const res = await call('POST', code, { create, state: JSON.parse(shared(getState())) })
  if (!res.ok) return res.status
  const { state } = (await res.json()) as { state: unknown }
  const here = getState()
  const all = merge(here, parseState(state))
  online = shared(parseState(state))
  if (shared(all) !== shared(here)) replaceState(all)
  return 200
}

let online = '' // Dernière version connue du serveur.
let running = false
let timer: ReturnType<typeof setTimeout> | undefined
export async function syncNow() {
  const c = readConf()
  if (!c || running) return
  running = true
  clearTimeout(timer)
  show('busy')
  try {
    const status = await exchange(c.code, !!c.create)
    if (conf !== c) return // Déconnecté pendant l'échange.
    if (status === 200) keep({ code: c.code, at: Date.now() }, 'ok')
    else if (status === 404) keep(null, 'gone')
    else show('error')
  } catch {
    if (conf === c) show('offline')
  } finally {
    running = false
    if (conf && view.status === 'ok') soon()
  }
}
function soon() {
  if (!readConf() || shared(getState()) === online) return
  clearTimeout(timer)
  timer = setTimeout(syncNow, DELAY)
}

export function createSync() {
  keep({ code: newCode(), at: null, create: true }, 'busy')
  return syncNow()
}
/** Rejoint un code existant. Rien n'est retenu si le code est inconnu ou le réseau absent. */
export async function joinSync(code: string): Promise<'ok' | 'unknown' | 'failed'> {
  try {
    const status = await exchange(code, false)
    if (status === 404) return 'unknown'
    if (status !== 200) return 'failed'
    keep({ code, at: Date.now() }, 'ok')
    return 'ok'
  } catch {
    return 'failed'
  }
}
export const leaveSync = () => { clearTimeout(timer); keep(null, 'off') }
/** Supprime la copie en ligne. La progression reste sur chaque appareil. */
export async function deleteSync(): Promise<boolean> {
  const c = readConf()
  if (!c) return true
  const ok = await call('DELETE', c.code).then((r) => r.ok, () => false)
  if (ok) leaveSync()
  return ok
}

export function startSync(): () => void {
  const awake = () => { if (!document.hidden) void syncNow() }
  // Un autre onglet a activé ou quitté la synchro.
  const other = (e: StorageEvent) => { if (e.key === CONF || e.key === null) { conf = undefined; readConf(); listeners.forEach((f) => f()) } }
  const stop = onProgress(soon)
  document.addEventListener('visibilitychange', awake)
  window.addEventListener('online', awake)
  window.addEventListener('storage', other)
  void syncNow()
  return () => {
    stop()
    document.removeEventListener('visibilitychange', awake)
    window.removeEventListener('online', awake)
    window.removeEventListener('storage', other)
  }
}
