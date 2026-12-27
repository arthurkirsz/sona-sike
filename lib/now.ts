'use client'
import { useSyncExternalStore } from 'react'

let now = 0
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined
const tick = () => { now = Date.now(); listeners.forEach((f) => f()) }
const onVisible = () => { if (!document.hidden) tick() }
function subscribe(f: () => void) {
  listeners.add(f)
  if (listeners.size === 1) {
    timer = setInterval(tick, 30_000)
    document.addEventListener('visibilitychange', onVisible)
  }
  return () => {
    listeners.delete(f)
    if (!listeners.size) {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }
}
/** Heure courante, rafraîchie toutes les 30 secondes et au retour sur l'onglet. */
export const useNow = () => useSyncExternalStore(subscribe, () => (now ||= Date.now()), () => 0)
