import type { Metadata } from 'next'
import { WordSearch } from '../../../components/WordSearch'
import { langOf, pageMeta } from '../../../lib/page'
import { ui } from '../../../lib/ui'
import { allWords, definition, shortOf } from '../../../lib/words'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return pageMeta(lang, '/words', ui[lang].words.title, ui[lang].words.lead)
}
export default async function Page({ params }: Props) {
  const lang = langOf((await params).lang)
  const t = ui[lang].words
  return (
    <div className="page wide">
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <WordSearch lang={lang} entries={allWords.map((w) => ({ id: w.id, gloss: shortOf(w.id, lang), definition: definition(w.id, lang), rare: w.usage === 'uncommon' }))} />
    </div>
  )
}
