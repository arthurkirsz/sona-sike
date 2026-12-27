import type { Metadata } from 'next'
import { fontClasses } from './fonts'
import { Glyph } from '../components/Glyph'
import { langs } from '../lib/langs'
import { ui } from '../lib/ui'
import './globals.css'

export const metadata: Metadata = { title: '404 | sona sike', robots: { index: false } }
// L'adresse ne dit pas la langue : on répond dans les deux.
export default function NotFound() {
  return (
    <html lang="en" className={fontClasses}>
      <body>
        <main className="page empty-page">
          <Glyph word="weka" className="huge" />
          {langs.map((l) => (
            <section key={l} lang={l}><h1>{ui[l].notFound.title}</h1><p>{ui[l].notFound.body}</p><p><a className="btn" href={`/${l}`}>{ui[l].notFound.home}</a></p></section>
          ))}
        </main>
      </body>
    </html>
  )
}
