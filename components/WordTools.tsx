'use client'
import { say } from '../lib/audio'
import type { Lang } from '../lib/langs'
import { addWord, useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'
import { Glyph } from './Glyph'

export function WordTools({ word, lang, taught }: { word: string; lang: Lang; taught: boolean }) {
  const t = ui[lang].words
  const ready = useReady()
  const { cards } = useStore()
  const has = ready && !!cards[`m:${word}`]
  return (
    <div className="actions">
      <button type="button" className="btn main" onClick={() => say(word, true)}><Glyph word="kalama" /> {t.listen(word)}</button>
      {taught && <button type="button" className="btn" disabled={has} onClick={() => addWord(word)}>{has ? t.added : t.add}</button>}
    </div>
  )
}
