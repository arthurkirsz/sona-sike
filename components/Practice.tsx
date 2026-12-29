'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { gloss, glyphHint } from '../content/glosses'
import { lessonById, lessons } from '../content/lessons'
import { say, saySentence } from '../lib/audio'
import { buildFree, buildLesson, isExact, isRight, reshuffle, type Step } from '../lib/exercises'
import type { Lang } from '../lib/langs'
import { finishLesson, getState } from '../lib/store'
import { useSync } from '../lib/sync'
import { ui } from '../lib/ui'
import { Glyph, Sitelen } from './Glyph'
import { SayButton } from './SayButton'

type Verdict = { ok: boolean } | null

/** Une leçon, ou sans `id` une série de phrases libres qui ne touche pas aux révisions. */
export function Practice({ lang, id }: { lang: Lang; id?: string }) {
  const t = ui[lang].practice
  const free = ui[lang].free
  const synced = useSync().code !== null
  const lesson = id ? lessonById.get(id)! : null
  const [steps, setSteps] = useState<Step[]>([])
  const [at, setAt] = useState(0)
  const [verdict, setVerdict] = useState<Verdict>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [built, setBuilt] = useState<number[]>([])
  const [finished, setFinished] = useState<'first' | 'again' | 'free' | 'none' | null>(null)
  const [total, setTotal] = useState(0)
  const [slips, setSlips] = useState(0)
  const missed = useRef(new Set<string>())
  const saving = useRef(false)
  const goRef = useRef<HTMLButtonElement>(null)
  const askRef = useRef<HTMLHeadingElement>(null)

  // Les exercices sont tirés au sort dans le navigateur, une fois la page affichée.
  const begin = useCallback(() => {
    const s = getState()
    const list = lesson ? buildLesson(lesson, s.settings.sound) : buildFree(Object.keys(s.lessons), s.settings.sound)
    setSteps(list)
    setTotal(list.length)
    setSlips(0)
    setAt(0)
    setVerdict(null)
    setPicked(null)
    setBuilt([])
    setFinished(list.length ? null : 'none')
  }, [lesson])
  useEffect(begin, [begin])

  const step = steps[at]
  useEffect(() => {
    if (!step) return
    if (step.type === 'word' || step.type === 'listen') say(step.word)
    if (step.type === 'build' && step.heard) void saySentence(step.sentence.tp)
    askRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])
  useEffect(() => { if (verdict) goRef.current?.focus({ preventScroll: true }) }, [verdict])

  const go = useCallback(async () => {
    if (at + 1 < steps.length) {
      setAt(at + 1)
      setVerdict(null)
      setPicked(null)
      setBuilt([])
      return
    }
    if (!id) return setFinished('free')
    if (saving.current) return
    saving.current = true
    const first = !getState().lessons[id]
    await finishLesson(id, missed.current)
    setFinished(first ? 'first' : 'again')
  }, [at, steps.length, id])

  const judge = useCallback((ok: boolean) => {
    if (!step || verdict) return
    setVerdict({ ok })
    if ('word' in step && step.type !== 'listen') say(step.word)
    if (step.type === 'translate' || (step.type === 'build' && !step.heard)) void saySentence(step.sentence.tp)
    if (!ok) {
      if (at < total) setSlips((n) => n + 1)
      if ('word' in step) missed.current.add(step.word)
      setSteps((list) => [...list, reshuffle(step)]) // Une erreur revient à la fin de la leçon.
    }
  }, [step, verdict, at, total])

  const choose = useCallback((i: number) => {
    if (!step || verdict || !('options' in step)) return
    const option = step.options[i]
    if (option === undefined) return
    setPicked(i)
    judge(step.type === 'translate' ? option === step.sentence : option === (step as { word: string }).word)
  }, [step, verdict, judge])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (/^[1-4]$/.test(e.key)) choose(Number(e.key) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose])

  if (finished === 'none' || finished === 'free') {
    const none = finished === 'none'
    return (
      <main className="practice done" id="main">
        <div className="stage">
          <Glyph word={none ? 'sona' : 'pona'} className="huge" />
          <h1 lang={none ? undefined : 'tok'}>{none ? free.emptyTitle : t.doneTitle}</h1>
          <p>{none ? free.emptyBody : free.done(total, total - slips)}</p>
          <div className="actions">
            {!none && <button type="button" className="btn main" onClick={begin}>{free.again}</button>}
            <Link className={none ? 'btn main' : 'btn'} href={`/${lang}/lessons`}>{ui[lang].review.toLessons}</Link>
          </div>
        </div>
      </main>
    )
  }
  if (finished && lesson) {
    const next = lessons[lesson.index + 1]
    return (
      <main className="practice done" id="main">
        <div className="stage">
          <span className="cartouche big">{lesson.words.map((w) => <Glyph key={w} word={w} />)}</span>
          <h1 lang="tok">{t.doneTitle}</h1>
          <p>{finished === 'first' ? t.doneBody(lesson.words.length) : t.doneAgain}</p>
          <div className="actions">
            {next && <Link className="btn main" href={`/${lang}/lessons/${next.id}`}>{t.nextLesson}</Link>}
            <Link className="btn" href={`/${lang}/me`}>{t.seeWords}</Link>
          </div>
          {!synced && <p className="hint">{ui[lang].sync.nudge} <Link href={`/${lang}/me#sync`}>{ui[lang].sync.title}</Link></p>}
        </div>
      </main>
    )
  }

  const optionClass = (right: boolean, i: number) => (!verdict ? '' : right ? 'right' : i === picked ? 'wrong' : 'dim')
  return (
    <main className="practice" id="main">
      <header className="practice-top">
        <Link href={lesson ? `/${lang}/lessons/${id}` : `/${lang}/lessons`} aria-label={lesson ? t.quit : free.quit} title={lesson ? t.quit : free.quit}><Glyph word="ala" /></Link>
        <progress value={at + (verdict ? 1 : 0)} max={steps.length || 1} aria-label={t.progress} />
      </header>
      <div className="stage" key={at} data-step={at}>
        {step?.type === 'word' && (
          <>
            <h1 ref={askRef} tabIndex={-1} className="ask">{t.newWord}</h1>
            <Glyph word={step.word} className="huge" />
            <button type="button" className="word-say" onClick={() => say(step.word, true)} aria-label={`${t.play} ${step.word}`}>
              <span lang="tok">{step.word}</span><Glyph word="kalama" />
            </button>
            <p className="gloss">{gloss(step.word, lang)}</p>
            <p className="hint">{glyphHint(step.word, lang)}</p>
          </>
        )}
        {step?.type === 'meaning' && (
          <>
            <h1 ref={askRef} tabIndex={-1} className="ask">{t.meaning}</h1>
            <Glyph word={step.word} className="huge" />
            <p className="target" lang="tok">{step.word}</p>
            <ol className="options">
              {step.options.map((w, i) => <li key={w}><button type="button" disabled={!!verdict} className={optionClass(w === step.word, i)} onClick={() => choose(i)}>{gloss(w, lang)}</button></li>)}
            </ol>
          </>
        )}
        {step?.type === 'glyph' && (
          <>
            <h1 ref={askRef} tabIndex={-1} className="ask">{t.glyph}</h1>
            <p className="target" lang="tok">{step.word}</p>
            <ol className="options glyphs">
              {step.options.map((w, i) => <li key={w}><button type="button" disabled={!!verdict} className={optionClass(w === step.word, i)} aria-label={glyphHint(w, lang)} onClick={() => choose(i)}><Glyph word={w} /></button></li>)}
            </ol>
          </>
        )}
        {step?.type === 'listen' && (
          <>
            <h1 ref={askRef} tabIndex={-1} className="ask">{t.listen}</h1>
            <button type="button" className="play" onClick={() => say(step.word, true)} aria-label={t.play}><Glyph word="kalama" /></button>
            <ol className="options">
              {step.options.map((w, i) => <li key={w}><button type="button" disabled={!!verdict} lang="tok" className={optionClass(w === step.word, i)} onClick={() => choose(i)}>{w}</button></li>)}
            </ol>
          </>
        )}
        {step?.type === 'translate' && (
          <>
            <h1 ref={askRef} tabIndex={-1} className="ask">{t.translate}</h1>
            <Sitelen text={step.sentence.tp} className="line" />
            <p className="target sentence" lang="tok">{step.sentence.tp}</p>
            <SayButton tp={step.sentence.tp} lang={lang} />
            <ol className="options one">
              {step.options.map((x, i) => <li key={x.tp}><button type="button" disabled={!!verdict} className={optionClass(x === step.sentence, i)} onClick={() => choose(i)}>{x[lang]}</button></li>)}
            </ol>
          </>
        )}
        {step?.type === 'build' && (
          <>
            <h1 ref={askRef} tabIndex={-1} className="ask">{step.heard ? t.dictation : t.build}</h1>
            {step.heard
              ? <button type="button" className="play" onClick={() => void saySentence(step.sentence.tp, true)} aria-label={t.play}><Glyph word="kalama" /></button>
              : <p className="target sentence">{step.sentence[lang]}</p>}
            <ul className="built" aria-label={t.yourSentence} aria-live="polite">
              {built.length === 0 && <li className="empty">{t.empty}</li>}
              {built.map((i) => <li key={i}><button type="button" disabled={!!verdict} lang="tok" aria-label={t.remove(step.tiles[i]!)} onClick={() => setBuilt(built.filter((x) => x !== i))}><Glyph word={step.tiles[i]!} />{step.tiles[i]}</button></li>)}
            </ul>
            <ul className="tiles" aria-label={t.tiles}>
              {step.tiles.map((w, i) => <li key={i}><button type="button" lang="tok" disabled={!!verdict || built.includes(i)} onClick={() => { setBuilt([...built, i]); if (!step.heard) say(w) }}><Glyph word={w} />{w}</button></li>)}
            </ul>
          </>
        )}
      </div>
      <footer className={`verdict ${verdict ? (verdict.ok ? 'ok' : 'no') : ''}`}>
        <div role="status">
          {verdict && step && (
            <>
              <strong>{verdict.ok ? t.right : t.wrong}</strong>
              {!verdict.ok && step.type === 'build' && <p>{step.heard ? t.heard : t.ours} <b lang="tok">{step.sentence.tp}</b></p>}
              {!verdict.ok && step.type === 'translate' && <p>{t.answer} <b>{step.sentence[lang]}</b></p>}
              {step.type === 'build' && step.heard && <p>{step.sentence[lang]}</p>}
              {'word' in step && step.type !== 'word' && <p><b lang="tok">{step.word}</b> {gloss(step.word, lang)}</p>}
              {'sentence' in step && step.sentence.note && <p>{step.sentence.note[lang]}</p>}
            </>
          )}
        </div>
        {verdict || step?.type === 'word'
          ? <button ref={goRef} type="button" className="btn main" onClick={go}>{t.go}</button>
          : step?.type === 'build' && <button type="button" className="btn main" disabled={!built.length} onClick={() => judge((step.heard ? isExact : isRight)(step.sentence, built.map((i) => step.tiles[i]!)))}>{t.check}</button>}
      </footer>
    </main>
  )
}
