import type { Metadata } from 'next'
import Link from 'next/link'
import { Sitelen } from '../../../components/Glyph'
import { lessonById } from '../../../content/lessons'
import { texts } from '../../../content/texts'
import { langOf, pageMeta } from '../../../lib/page'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return pageMeta(lang, '/read', ui[lang].read.title, ui[lang].read.lead)
}
export default async function Page({ params }: Props) {
  const lang = langOf((await params).lang)
  const t = ui[lang].read
  return (
    <div className="page">
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <ul className="texts">
        {texts.map((x) => (
          <li key={x.id}><Link href={`/${lang}/read/${x.id}`}>
            <Sitelen text={x.title} />
            <b lang="tok">{x.title}</b>
            <span>{x.about[lang]}</span>
            <small>{t.after(lessonById.get(x.after)!.title[lang])}</small>
          </Link></li>
        ))}
      </ul>
    </div>
  )
}
