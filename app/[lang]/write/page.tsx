import type { Metadata } from 'next'
import { Converter, NameMaker } from '../../../components/Writer'
import { langOf, pageMeta } from '../../../lib/page'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return pageMeta(lang, '/write', ui[lang].write.title, ui[lang].write.lead)
}
export default async function Page({ params }: Props) {
  const lang = langOf((await params).lang)
  return (
    <div className="page">
      <h1>{ui[lang].write.title}</h1>
      <p className="lead">{ui[lang].write.lead}</p>
      <NameMaker lang={lang} />
      <Converter lang={lang} />
    </div>
  )
}
