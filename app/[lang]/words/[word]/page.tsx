import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Glyph, Interlinear } from '../../../../components/Glyph'
import { Report } from '../../../../components/Report'
import { SayButton } from '../../../../components/SayButton'
import { WordTools } from '../../../../components/WordTools'
import { glyphHint } from '../../../../content/glosses'
import { allSentences, lessonById, lessonOfWord } from '../../../../content/lessons'
import { wordsOf } from '../../../../lib/exercises'
import { langOf, pageMeta } from '../../../../lib/page'
import { ui } from '../../../../lib/ui'
import { allWords, definition, isTranslated, noteOf, otherLanguages, shortOf, wordById } from '../../../../lib/words'

type Props = { params: Promise<{ lang: string; word: string }> }
export const generateStaticParams = () => allWords.map((w) => ({ word: w.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, word } = await params
  const lang = langOf(raw)
  if (!wordById.has(word)) return {}
  return pageMeta(lang, `/words/${word}`, `${word} : ${shortOf(word, lang)}`, `${word} (toki pona) : ${definition(word, lang)}`.slice(0, 200))
}

export default async function Page({ params }: Props) {
  const { lang: raw, word } = await params
  const lang = langOf(raw)
  const t = ui[lang].words
  const w = wordById.get(word)
  if (!w) notFound()
  const lesson = lessonById.get(lessonOfWord.get(word) ?? '')
  const note = noteOf(word, lang)
  const examples = allSentences.filter((s) => wordsOf(s.tp).includes(word)).slice(0, 5)
  const hint = glyphHint(word, lang)
  return (
    <article className="page word">
      <p className="crumb"><Link href={`/${lang}/words`}>{t.title}</Link></p>
      <header className="word-head">
        <Glyph word={word} className="huge" />
        <div><h1 lang="tok">{word}</h1><p>{shortOf(word, lang)}</p></div>
      </header>
      <WordTools word={word} lang={lang} taught={!!lesson} />
      <section><h2>{t.definition}</h2><p>{definition(word, lang)}</p>{!isTranslated(word, lang) && <p className="hint">{t.missing}</p>}</section>
      {hint && <section><h2>{t.glyph}</h2><p>{hint}</p></section>}
      {examples.length > 0 && (
        <section><h2>{t.examples}</h2>
          <ul className="examples">{examples.map((s) => <li key={s.id}><Interlinear tp={s.tp} lang={lang} /><span className="meaning">{s[lang]} <SayButton tp={s.tp} lang={lang} /></span></li>)}</ul>
        </section>
      )}
      {note?.commentary && <section><h2>{t.note}</h2><p>{note.commentary}</p></section>}
      {note?.etymology && <section><h2>{t.origin}</h2><p>{note.etymology}</p></section>}
      {(lesson || w.see.length > 0) && (
        <section>
          {lesson && <p>{t.lesson} <Link href={`/${lang}/lessons/${lesson.id}`}>{lesson.title[lang]}</Link></p>}
          {w.see.length > 0 && <p>{t.also} {w.see.map((s, i) => <span key={s}>{i > 0 && ', '}<Link href={`/${lang}/words/${s}`} lang="tok">{s}</Link></span>)}</p>}
        </section>
      )}
      <details><summary>{t.languages}</summary>
        <dl className="langs">{otherLanguages(word, lang).map((o) => <div key={o.id}><dt lang={o.locale}>{o.name}</dt><dd lang={o.locale} dir={o.dir}>{o.text}</dd></div>)}</dl>
      </details>
      <p className="source">{t.source}</p>
      <Report lang={lang} path={`/words/${word}`} what={word} />
    </article>
  )
}
