'use client'
import { useEffect } from 'react'
import type { Lang } from '../lib/langs'

export function Offline({ lang }: { lang: Lang }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker
      .register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`)
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => reg.active?.postMessage({ type: 'prepare', lang }))
      .catch(() => {}) // Sans service worker, l'app marche, mais en ligne seulement.
  }, [lang])
  return null
}
