import type { Metadata } from 'next'
import { FreeLink } from '../../../components/FreeLink'
import { LessonList } from '../../../components/LessonList'
import { langOf, pageMeta } from '../../../lib/page'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return pageMeta(lang, '/lessons', ui[lang].lessons.title, ui[lang].lessons.lead)
}
export default async function Page({ params }: Props) {
  const lang = langOf((await params).lang)
  const t = ui[lang].lessons
  return (
    <div className="page wide">
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <div className="actions free"><FreeLink lang={lang} /></div>
      <LessonList lang={lang} />
    </div>
  )
}
