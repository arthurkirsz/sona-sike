'use client'
import Link from 'next/link'
import { useState } from 'react'
import { gloss } from '../content/glosses'
import type { Text } from '../content/texts'
import { say } from '../lib/audio'
import { lessonOfWord } from '../content/lessons'
import { addWord, useReady, useStore } from '../lib/store'
import type { Lang } from '../lib/langs'
import { tokenize } from '../lib/text'
import { ui } from '../lib/ui'
import { Glyph, Sitelen } from './Glyph'
import { SayButton } from './SayButton'

export function Reader({ text, lang }: { text: Text; lang: Lang }) {
  const t = ui[lang].read
  const [script, setScript] = useState<'latin' | 'sitelen'>('latin')
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set())
  const [word, setWord] = useState<{ text: string; name: boolean } | null>(null)
  const ready = useReady()
  const { cards } = useStore()
  const canAdd = ready && word && !word.name && lessonOfWord.has(word.text) && !cards[`m:${word.text}`]
  const all = open.size === text.lines.length
  const toggle = (i: number) => { const n = new Set(open); if (!n.delete(i)) n.add(i); setOpen(n) }
  return (
    <>
      <div className="reader-tools">
        <fieldset className="switch"><legend className="sr">{t.script}</legend>
          {(['latin', 'sitelen'] as const).map((s) => <label key={s}><input type="radio" name="script" checked={script === s} onChange={() => setScript(s)} /><span>{t[s]}</span></label>)}
        </fieldset>
        <button type="button" className="link" onClick={() => setOpen(all ? new Set() : new Set(text.lines.keys()))}>{all ? t.hideAll : t.revealAll}</button>
      </div>
      <ol className={`reader ${script}`}>
        {text.lines.map((line, i) => (
          <li key={i}>
            <p lang="tok">
              {tokenize(line.tp).map((tok, j) => tok.kind === 'word' || tok.kind === 'name' ? (
                <button key={j} type="button" aria-label={script === 'sitelen' ? tok.text : undefined} className={word?.text === tok.text ? 'on' : ''} onClick={() => { setWord({ text: tok.text, name: tok.kind === 'name' }); if (tok.kind === 'word') say(tok.text, true) }}>
                  {script === 'sitelen' ? <Sitelen text={tok.text} /> : tok.text}
                </button>
              ) : <span key={j}>{script === 'sitelen' ? tok.text.replace(/\S/g, (c) => (/[.!?:]/.test(c) ? c : '')) : tok.text}</span>)}
            </p>
            <SayButton tp={line.tp} lang={lang} />
            <button type="button" className="reveal" aria-expanded={open.has(i)} onClick={() => toggle(i)}>{open.has(i) ? line[lang] : t.reveal}</button>
          </li>
        ))}
      </ol>
      <div className="lookup" role="status">
        {word ? (word.name ? <p><b lang="tok">{word.text}</b> {t.name}</p> : <p><Glyph word={word.text} /><Link href={`/${lang}/words/${word.text}`} lang="tok">{word.text}</Link> {gloss(word.text, lang)}</p>) : <p>{t.pick}</p>}
        {canAdd && <button type="button" className="add" onClick={() => addWord(word.text)}>{ui[lang].words.add}</button>}
      </div>
    </>
  )
}
