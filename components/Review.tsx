'use client'
import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gloss, glyphHint } from '../content/glosses'
import { allSentences, lessonOfWord, sentenceById } from '../content/lessons'
import { say, saySentence } from '../lib/audio'
import { wordsOf } from '../lib/exercises'
import type { Lang } from '../lib/langs'
import { useNow } from '../lib/now'
import { Again, contentOf, earlyQueue, getScheduler, Good, grades, kindOf, preview, queue, type Card, type Grade } from '../lib/srs'
import { activeCards, answer, getState, isEarly, learnNew, useReady, useStore, wordsLeft } from '../lib/store'
import { interval, relative, ui } from '../lib/ui'
import { FreeLink } from './FreeLink'
import { Glyph, Sitelen } from './Glyph'
import { SayButton } from './SayButton'

/** `met` : mots nouveaux déjà présentés, qui peuvent maintenant être demandés. */
type Session = { list: string[]; at: number; n: number; ok: number; met: string[] }
const NEW_WORDS = 5
type Undo = { run: () => void; session: Session }

/** Une phrase d'exemple prise dans une leçon déjà faite. */
function example(word: string) {
  const done = getState().lessons
  return allSentences.find((s) => wordsOf(s.tp).includes(word) && done[s.lesson]) ?? allSentences.find((s) => wordsOf(s.tp).includes(word) && s.lesson === lessonOfWord.get(word))
}

export function Review({ lang }: { lang: Lang }) {
  const t = ui[lang].review
  const ready = useReady()
  const state = useStore()
  const now = useNow()
  const [session, setSession] = useState<Session | null>(null)
  const [shown, setShown] = useState(false)
  const [next, setNext] = useState<Record<number, Card> | null>(null)
  const [undo, setUndo] = useState<Undo | null>(null)
  const busy = useRef(false)
  const answerRef = useRef<HTMLDivElement>(null)

  const open = useCallback((list: string[]) => {
    setSession(list.length ? { list, at: 0, n: 0, ok: 0, met: [] } : null)
    setShown(false)
    setUndo(null)
  }, [])
  const start = useCallback(() => {
    const s = getState()
    open(queue(activeCards(s), Date.now(), s.settings.session))
  }, [open])
  useEffect(start, [start])
  const learn = () => { learnNew(NEW_WORDS); start() }
  const train = () => { const s = getState(); open(earlyQueue(activeCards(s), s.settings.session)) }

  const key = session?.list[session.at]
  const card = key ? state.cards[key] : undefined

  // Un mot jamais vu se présente avant d'être demandé.
  const intro = !!key && !!card && kindOf(key) === 'm' && card.last === null && !session!.met.includes(key)
  const early = !!card && isEarly(card, now)
  const meet = useCallback(() => {
    if (!session || !key) return
    const list = [...session.list]
    list.splice(session.at, 1)
    list.splice(Math.min(session.at + 3, list.length), 0, key)
    setSession({ ...session, list, met: [...session.met, key] })
  }, [session, key])

  // Une carte disparue (import, effacement dans un autre onglet) : on repart de l'état réel.
  useEffect(() => { if (key && !card) start() }, [key, card, start])

  const show = useCallback(async () => {
    if (!key || !card || shown || intro) return
    const s = await getScheduler(getState().settings.retention)
    setNext(preview(s, key, card, Date.now()))
    setShown(true)
    const kind = kindOf(key)
    if (kind === 't') void saySentence(sentenceById.get(contentOf(key))?.tp ?? '')
    else if (kind !== 'm') say(contentOf(key))
  }, [key, card, shown, intro])
  useEffect(() => { if (shown) answerRef.current?.focus({ preventScroll: true }) }, [shown])
  useEffect(() => {
    if (!key) return
    if (kindOf(key) === 'm') say(contentOf(key))
    // Sans son, cette carte n'a pas de question : elle parle même si la lecture automatique est coupée.
    if (kindOf(key) === 'l') say(contentOf(key), true)
  }, [key, session?.at, session?.met.length])

  const grade = useCallback(async (g: Grade) => {
    if (!session || !key || !shown || busy.current) return
    busy.current = true
    const run = await answer(key, g)
    const after = getState().cards[key]
    const list = [...session.list]
    // Ratée ou encore fragile : elle revient quelques cartes plus loin.
    if (after && !isEarly(after, Date.now())) list.splice(Math.min(session.at + 5, list.length), 0, key)
    setUndo({ run, session })
    setSession({ ...session, list, at: session.at + 1, n: session.n + 1, ok: session.ok + (g === Again ? 0 : 1) })
    setShown(false)
    busy.current = false
  }, [session, key, shown])

  const back = useCallback(() => {
    if (!undo || busy.current) return
    undo.run()
    setSession(undo.session)
    setShown(false)
    setUndo(null)
  }, [undo])

  // Avant l'affichage, sinon une touche pressée aussitôt la réponse visible serait perdue.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const el = e.target as HTMLElement
      if ((e.key === ' ' || e.key === 'Enter') && !shown && key && !el.closest('a, button')) { e.preventDefault(); if (intro) meet(); else void show() }
      else if (shown && /^[1-4]$/.test(e.key) && (!early || /[13]/.test(e.key))) void grade(grades[Number(e.key) - 1]!)
      else if (e.key.toLowerCase() === 'u') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, key, show, grade, back, intro, meet, early])

  if (!ready) return <div className="page" aria-busy="true"><h1 className="sr">{t.title}</h1></div>

  const active = activeCards(state)
  const due = queue(active, now).length
  const left = wordsLeft(state).length
  const known = Object.keys(active).length > 0
  // De quoi continuer à tout moment, même quand rien n'est dû.
  const more = (
    <>
      {due > 0 && <button type="button" className="btn main" onClick={start}>{t.more(due)}</button>}
      {left > 0 && <button type="button" className={due > 0 ? 'btn' : 'btn main'} onClick={learn}>{t.learn(Math.min(NEW_WORDS, left))}</button>}
      {known && <button type="button" className="btn" onClick={train}>{t.train}</button>}
    </>
  )
  if (!session) {
    const soonest = Math.min(...Object.values(active).map((c) => c.due))
    return (
      <div className="page empty-page">
        <Glyph word="sike" className="huge" />
        <h1>{known ? t.emptyTitle : t.startTitle}</h1>
        <p>{Number.isFinite(soonest) ? t.emptyLater(relative(soonest - now, lang)) : t.emptyNever}</p>
        <div className="actions">
          {more}
          <Link className="btn" href={`/${lang}/lessons`}>{t.toLessons}</Link>
          <FreeLink lang={lang} />
          <Link className="btn" href={`/${lang}/read`}>{t.toRead}</Link>
        </div>
      </div>
    )
  }
  if (!key) {
    return (
      <div className="page empty-page">
        <Glyph word="pona" className="huge" />
        <h1>{t.doneTitle}</h1>
        <p>{t.doneBody(session.n, session.ok)}</p>
        <div className="actions">
          {more}
          <FreeLink lang={lang} />
          <Link className="btn" href={`/${lang}/me`}>{ui[lang].practice.seeWords}</Link>
          {undo && <button type="button" className="btn" onClick={back}>{t.undo}</button>}
        </div>
      </div>
    )
  }

  const kind = kindOf(key)
  const content = contentOf(key)
  const sentence = kind === 't' ? sentenceById.get(content) : undefined
  const ex = kind !== 't' && (shown || intro) ? example(content) : undefined
  return (
    <div className="review">
      <h1 className="sr">{t.title}</h1>
      <div className="review-top">
        <span>{t.left(session.list.length - session.at)}</span>
        {undo && <button type="button" className="link" onClick={back}>{t.undo}</button>}
      </div>
      <div className="stage" key={`${session.at}-${session.met.length}`}>
        <p className="ask">{intro ? ui[lang].practice.newWord : t.ask[kind]}</p>
        {kind === 'm' && <p className="target" lang="tok">{content}</p>}
        {kind === 'w' && <p className="target gloss-target">{gloss(content, lang)}</p>}
        {kind === 's' && <Glyph word={content} className="huge" />}
        {kind === 'l' && <button type="button" className="play" onClick={() => say(content, true)} aria-label={ui[lang].practice.play}><Glyph word="kalama" /></button>}
        {kind === 't' && <p className="target sentence" lang="tok">{sentence?.tp}</p>}
        {(shown || intro) && (
          <div className="answer" ref={answerRef} tabIndex={-1}>
            {sentence ? (
              <><Sitelen text={sentence.tp} className="line" /><p className="gloss">{sentence[lang]} <SayButton tp={sentence.tp} lang={lang} /></p>{sentence.note && <p className="hint">{sentence.note[lang]}</p>}</>
            ) : (
              <>
                {kind !== 's' && <Glyph word={content} className="huge" />}
                {kind !== 'm' && <p className="target" lang="tok">{content}</p>}
                {kind !== 'w' && <p className="gloss">{gloss(content, lang)}</p>}
                <p className="hint">{glyphHint(content, lang)}</p>
                {ex && <p className="example"><b lang="tok">{ex.tp}</b> {ex[lang]}</p>}
              </>
            )}
          </div>
        )}
      </div>
      <div className="review-bar">
        {intro ? <button type="button" className="btn main" onClick={meet}>{ui[lang].practice.go}</button> : shown && early ? (
          <div className="grades two">
            <button type="button" className="grade g1" onClick={() => grade(Again)}><b>{t.grades[0]}</b></button>
            <button type="button" className="grade g3" onClick={() => grade(Good)}><b>{t.grades[2]}</b></button>
          </div>
        ) : shown ? (
          <div className="grades">
            {grades.map((g, i) => (
              <button key={g} type="button" className={`grade g${i + 1}`} onClick={() => grade(g)}>
                <b>{t.grades[i]}</b>{next?.[g] && <small>{interval(next[g].due - (next[g].last ?? 0), lang)}</small>}
              </button>
            ))}
          </div>
        ) : <button type="button" className="btn main" onClick={show}>{t.show}</button>}
        {early && <p className="hint early">{t.early}</p>}
        <p className="keys">{t.keys}</p>
      </div>
    </div>
  )
}
