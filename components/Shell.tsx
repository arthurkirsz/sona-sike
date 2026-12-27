'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import type { Lang } from '../lib/langs'
import { ui } from '../lib/ui'
import { activeCards, useReady, useSaveFailed, useStore } from '../lib/store'
import { queue } from '../lib/srs'
import { useNow } from '../lib/now'
import { Glyph } from './Glyph'

const tabs = [
  ['lessons', 'sona'], ['review', 'sike'], ['words', 'nimi'], ['read', 'lipu'], ['write', 'sitelen'], ['me', 'mi'],
] as const

export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = ui[lang]
  const path = usePathname()
  const ready = useReady()
  const state = useStore()
  const failed = useSaveFailed()
  const now = useNow()
  const due = ready ? queue(activeCards(state), now).length : 0
  const other: Lang = lang === 'fr' ? 'en' : 'fr'
  const rest = path.replace(/^\/[a-z]{2}(?=\/|$)/, '')

  if (rest.endsWith('/practice')) return <>{children}</>
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <Link href={`/${lang}`} className="brand"><Glyph word="sike" /> sona sike</Link>
        <nav className="tabs" aria-label="sona sike">
          {tabs.map(([id, word]) => {
            const active = rest === `/${id}` || rest.startsWith(`/${id}/`)
            return (
              <Link key={id} href={`/${lang}/${id}`} aria-current={active ? 'page' : undefined}>
                <Glyph word={word} />
                <span>{t.nav[id]}</span>
                {id === 'review' && due > 0 && <em aria-label={t.home.due(due)}>{due > 99 ? '99+' : due}</em>}
              </Link>
            )
          })}
        </nav>
        <a className="lang" href={`/${other}${rest}`} hrefLang={other} lang={other}
          onClick={() => { document.cookie = `lang=${other};path=/;max-age=31536000;samesite=lax` }}>
          {t.otherLang}
        </a>
      </header>
      {failed && <p className="alert" role="alert">{t.me.saveFailed}</p>}
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="foot">
        <Link href={`/${lang}/about`}>{t.nav.about}</Link>
        <a href="https://github.com/arthurkirsz/sona-sike">GitHub</a>
        <span>Linku, CC BY-SA 4.0</span>
      </footer>
    </>
  )
}
