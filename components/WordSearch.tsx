'use client'
import Link from 'next/link'
import { useDeferredValue, useMemo, useState } from 'react'
import type { Lang } from '../lib/langs'
import { ui } from '../lib/ui'
import { Glyph } from './Glyph'

export type Entry = { id: string; gloss: string; definition: string; rare: boolean }
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/[‧·]/g, '')

export function WordSearch({ lang, entries }: { lang: Lang; entries: Entry[] }) {
  const t = ui[lang].words
  const [q, setQ] = useState('')
  const query = fold(useDeferredValue(q).trim())
  const index = useMemo(() => entries.map((e) => ({ e, id: fold(e.id), gloss: fold(e.gloss), def: fold(e.definition) })), [entries])
  const found = useMemo(() => {
    if (!query) return entries
    const starts = (s: string) => s.split(/[^\p{L}]+/u).some((w) => w.startsWith(query))
    // Mot exact, début du mot, puis glose, puis définition longue.
    const score = (x: (typeof index)[number]) =>
      x.id === query ? 0 : x.id.startsWith(query) ? 1 : starts(x.gloss) ? 2 : starts(x.def) || x.def.includes(` ${query}`) ? 3 : 9
    return index.map((x) => ({ e: x.e, s: score(x) })).filter((x) => x.s < 9).sort((a, b) => a.s - b.s).map((x) => x.e)
  }, [query, entries, index])
  return (
    <>
      <label className="search">
        <span>{t.search}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} />
      </label>
      <p className="count" role="status">{found.length ? t.results(found.length) : t.none(q.trim())}</p>
      <ul className="words">
        {found.map((e) => (
          <li key={e.id}><Link href={`/${lang}/words/${e.id}`} prefetch={false}><Glyph word={e.id} /><b lang="tok">{e.id}</b><span>{e.gloss}{e.rare && <small> {t.rare}</small>}</span></Link></li>
        ))}
      </ul>
    </>
  )
}
