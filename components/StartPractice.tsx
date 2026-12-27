'use client'
import Link from 'next/link'
import type { Lang } from '../lib/langs'
import { useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'

export function StartPractice({ lang, id }: { lang: Lang; id: string }) {
  const ready = useReady()
  const state = useStore()
  const done = ready && state.lessons[id]
  return <p><Link className="btn main" href={`/${lang}/lessons/${id}/practice`}>{done ? ui[lang].lessons.again : ui[lang].lessons.begin}</Link></p>
}
