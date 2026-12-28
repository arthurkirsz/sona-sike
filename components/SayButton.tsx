'use client'
import { saySentence } from '../lib/audio'
import type { Lang } from '../lib/langs'
import { spokenParts } from '../lib/text'
import { ui } from '../lib/ui'
import { Glyph } from './Glyph'

/** Écouter une phrase. Absent quand un nom propre n'a pas d'enregistrement. */
export function SayButton({ tp, lang }: { tp: string; lang: Lang }) {
  if (!spokenParts(tp)) return null
  return <button type="button" className="say" aria-label={ui[lang].words.listen(tp)} title={ui[lang].words.listenShort} onClick={() => void saySentence(tp, true)}><Glyph word="kalama" /></button>
}
