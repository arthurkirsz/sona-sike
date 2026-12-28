'use client'
import Link from 'next/link'
import type { Lang } from '../lib/langs'
import { useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'

/** Pratique libre, proposée dès qu'une leçon est faite. */
export function FreeLink({ lang }: { lang: Lang }) {
  const ready = useReady()
  const { lessons } = useStore()
  if (!ready || !Object.keys(lessons).length) return null
  return <Link className="btn" href={`/${lang}/practice`}>{ui[lang].free.title}</Link>
}
