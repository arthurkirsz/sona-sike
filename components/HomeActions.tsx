'use client'
import Link from 'next/link'
import { lessons } from '../content/lessons'
import type { Lang } from '../lib/langs'
import { useNow } from '../lib/now'
import { queue } from '../lib/srs'
import { activeCards, useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'

export function HomeActions({ lang }: { lang: Lang }) {
  const t = ui[lang].home
  const ready = useReady()
  const state = useStore()
  const now = useNow()
  const due = ready ? queue(activeCards(state), now).length : 0
  const started = ready && Object.keys(state.cards).length > 0
  const next = lessons.find((l) => !state.lessons[l.id])
  return (
    <div className="actions">
      {due > 0 && <Link className="btn main" href={`/${lang}/review`}>{t.due(due)}</Link>}
      {next && <Link className={due > 0 ? 'btn' : 'btn main'} href={`/${lang}/lessons/${next.id}`}>{started ? t.next : t.start}</Link>}
      {started && due === 0 && <Link className="btn" href={`/${lang}/review`}>{t.train}</Link>}
    </div>
  )
}
