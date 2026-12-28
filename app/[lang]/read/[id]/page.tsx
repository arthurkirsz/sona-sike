import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Report } from '../../../../components/Report'
import { Reader } from '../../../../components/Reader'
import { texts } from '../../../../content/texts'
import { langOf, pageMeta } from '../../../../lib/page'
import { ui } from '../../../../lib/ui'

type Props = { params: Promise<{ lang: string; id: string }> }
export const generateStaticParams = () => texts.map((t) => ({ id: t.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, id } = await params
  const lang = langOf(raw)
  const x = texts.find((t) => t.id === id)
  return x ? pageMeta(lang, `/read/${id}`, x.title, x.about[lang]) : {}
}
export default async function Page({ params }: Props) {
  const { lang: raw, id } = await params
  const lang = langOf(raw)
  const x = texts.find((t) => t.id === id)
  if (!x) notFound()
  return (
    <article className="page">
      <p className="crumb"><Link href={`/${lang}/read`}>{ui[lang].read.back}</Link></p>
      <h1 lang="tok">{x.title}</h1>
      <p className="lead">{x.about[lang]}</p>
      <Reader text={x} lang={lang} />
      <Report lang={lang} path={`/read/${x.id}`} what={x.title} />
    </article>
  )
}
