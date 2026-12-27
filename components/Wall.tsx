'use client'
import { useState } from 'react'
import { lessons } from '../content/lessons'
import { gloss } from '../content/glosses'
import type { Lang } from '../lib/langs'
import { say } from '../lib/audio'
import { strength } from '../lib/srs'
import { useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'
import { Glyph } from './Glyph'
import Link from 'next/link'

const order = lessons.flatMap((l) => l.words)

/** Tous les mots. Une fois l'apprentissage commencé, chaque signe fonce avec la mémoire. */
export function Wall({ lang }: { lang: Lang }) {
  const t = ui[lang]
  const ready = useReady()
  const { cards } = useStore()
  const [word, setWord] = useState('toki')
  const learning = ready && Object.keys(cards).length > 0
  return (
    <div className="wall">
      <div className="wall-read" aria-live="polite">
        <Glyph word={word} />
        <p><Link href={`/${lang}/words/${word}`} lang="tok">{word}</Link><span>{gloss(word, lang)}</span></p>
      </div>
      <ul className="wall-grid" aria-label={t.home.wallLabel}>
        {order.map((w) => (
          <li key={w}>
            <button
              type="button" aria-label={`${w} : ${gloss(w, lang)}`} aria-pressed={w === word}
              data-strength={learning ? strength(cards, w) : 4}
              onClick={() => { setWord(w); say(w, true) }}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setWord(w) }}
            >
              <Glyph word={w} />
            </button>
          </li>
        ))}
      </ul>
      {learning && <p className="wall-note">{t.home.strengthNote}</p>}
    </div>
  )
}
