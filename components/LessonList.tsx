'use client'
import Link from 'next/link'
import { lessons } from '../content/lessons'
import type { Lang } from '../lib/langs'
import { useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'
import { Glyph } from './Glyph'

export function LessonList({ lang }: { lang: Lang }) {
  const t = ui[lang].lessons
  const ready = useReady()
  const { lessons: done } = useStore()
  const next = ready ? lessons.find((l) => !done[l.id])?.id : undefined
  return (
    <ol className="lessons">
      {lessons.map((l, i) => {
        const status = ready && done[l.id] ? 'done' : l.id === next ? 'next' : 'todo'
        return (
          <li key={l.id}>
            <Link href={`/${lang}/lessons/${l.id}`} className={`lesson ${status}`}>
              <span className="cartouche">{l.words.map((w) => <Glyph key={w} word={w} />)}</span>
              <span className="lesson-title">{i + 1}. {l.title[lang]}{status !== 'todo' && <small> {status === 'done' ? t.done : t.next}</small>}</span>
              <span className="lesson-words" lang="tok">{l.words.join(', ')}</span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
