import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Glyph, Interlinear } from '../../../../components/Glyph'
import { Report } from '../../../../components/Report'
import { SayButton } from '../../../../components/SayButton'
import { StartPractice } from '../../../../components/StartPractice'
import { gloss } from '../../../../content/glosses'
import { lessonById, lessons } from '../../../../content/lessons'
import { langOf, pageMeta } from '../../../../lib/page'
import { ui } from '../../../../lib/ui'

type Props = { params: Promise<{ lang: string; id: string }> }
export const generateStaticParams = () => lessons.map((l) => ({ id: l.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, id } = await params
  const lang = langOf(raw)
  const l = lessonById.get(id)
  if (!l) return {}
  return pageMeta(lang, `/lessons/${id}`, `${l.title[lang]} (${ui[lang].lessons.title.toLowerCase()} ${l.index + 1})`, `${l.notes.map((n) => n.title[lang]).join('. ')}. ${l.words.join(', ')}.`)
}

export default async function Page({ params }: Props) {
  const { lang: raw, id } = await params
  const lang = langOf(raw)
  const t = ui[lang].lessons
  const l = lessonById.get(id)
  if (!l) notFound()
  const prev = lessons[l.index - 1]
  const next = lessons[l.index + 1]
  return (
    <article className="page">
      <p className="crumb"><Link href={`/${lang}/lessons`}>{t.all}</Link></p>
      <h1>{l.index + 1}. {l.title[lang]}</h1>
      <h2 className="sr">{t.words}</h2>
      <ul className="word-row">
        {l.words.map((w) => (
          <li key={w}><Link href={`/${lang}/words/${w}`}><Glyph word={w} /><b lang="tok">{w}</b><span>{gloss(w, lang)}</span></Link></li>
        ))}
      </ul>
      <StartPractice lang={lang} id={l.id} skip />
      {l.notes.map((n) => (
        <section key={n.title.en} className="note">
          <h2>{n.title[lang]}</h2>
          <p>{n.body[lang]}</p>
          <ul className="examples">
            {n.examples.map((e) => <li key={e.tp}><Interlinear tp={e.tp} lang={lang} /><span className="meaning">{e[lang]} <SayButton tp={e.tp} lang={lang} /></span></li>)}
          </ul>
        </section>
      ))}
      <StartPractice lang={lang} id={l.id} />
      <nav className="pager">
        {prev && <Link href={`/${lang}/lessons/${prev.id}`}><small>{t.prev}</small>{prev.title[lang]}</Link>}
        {next && <Link className="right" href={`/${lang}/lessons/${next.id}`}><small>{t.following}</small>{next.title[lang]}</Link>}
      </nav>
      <Report lang={lang} path={`/lessons/${l.id}`} what={l.title[lang]} />
    </article>
  )
}
