'use client'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '../lib/langs'
import { isValidName, suggestNames } from '../lib/names'
import { cartouche, cartoucheText, glyph, letterWords, tokenize, toSitelenPona } from '../lib/text'
import { ui } from '../lib/ui'
import { Glyph } from './Glyph'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

export function NameMaker({ lang }: { lang: Lang }) {
  const t = ui[lang].write
  const [raw, setRaw] = useState('')
  const [name, setName] = useState('')
  const [picks, setPicks] = useState<number[]>([])
  const options = suggestNames(raw, lang)
  const valid = isValidName(name)
  const parts = valid ? cartouche(name, picks) : []
  const pick = (n: string) => { setName(n); setPicks([]) }

  async function save() {
    const styles = getComputedStyle(document.documentElement)
    const family = styles.getPropertyValue('--font-sitelen')
    const text = styles.getPropertyValue('--font-text')
    // La police de secours s'appuie sur Arial, absente de Linux et d'Android : son échec ne doit pas bloquer l'image.
    await Promise.allSettled([document.fonts.load(`200px ${family}`, glyph('jan')), document.fonts.load(`800 72px ${text}`)])
    const line = glyph('jan') + cartoucheText(parts)
    const c = document.createElement('canvas')
    const g = c.getContext('2d')!
    g.font = `200px ${family}`
    c.width = Math.max(900, Math.ceil(g.measureText(line).width) + 200)
    c.height = 560
    g.fillStyle = '#ffcf33'
    g.fillRect(0, 0, c.width, c.height)
    g.fillStyle = '#1c1638'
    g.textAlign = 'center'
    g.font = `200px ${family}`
    g.fillText(line, c.width / 2, 300)
    g.font = `800 72px ${text}`
    g.fillText(`jan ${name}`, c.width / 2, 450)
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `jan-${name}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    })
  }

  return (
    <section className="tool">
      <h2>{t.nameTitle}</h2>
      <label className="field"><span>{t.nameLabel}</span>
        <input value={raw} maxLength={40} autoComplete="off" spellCheck={false} onChange={(e) => { setRaw(e.target.value); pick(suggestNames(e.target.value, lang)[0] ?? '') }} />
      </label>
      <p className="hint">{t.nameHelp}</p>
      {options.length > 0 && (
        <>
          <div className="chips" role="group" aria-label={t.choose}>
            {options.map((o) => <button key={o} type="button" aria-pressed={o === name} onClick={() => pick(o)}>{o}</button>)}
          </div>
          <label className="field"><span>{t.tune}</span>
            <input value={name} maxLength={24} autoComplete="off" spellCheck={false} aria-invalid={!valid} onChange={(e) => pick(cap(e.target.value.trim()))} />
          </label>
          {!valid && <p className="error" role="alert">{t.invalid}</p>}
        </>
      )}
      {valid && (
        <div className="name-card">
          <div className="name-sign">
            <Glyph word="jan" />
            <span className="cartouche big">
              {parts.map((p, i) => (
                <button key={i} type="button" title={p.word} aria-label={t.change(p.letter, p.word)} disabled={letterWords(p.letter).length < 2}
                  onClick={() => setPicks((old) => { const n = [...old]; n[i] = (n[i] ?? 0) + 1; return n })}>
                  <Glyph word={p.word} />
                </button>
              ))}
            </span>
          </div>
          <p className="hint">{t.glyphHelp}</p>
          <p className="hello"><b lang="tok">{t.hello(name)}</b> {t.helloMeaning(name)}</p>
          <button type="button" className="btn main" onClick={save}>{t.save}</button>
        </div>
      )}
    </section>
  )
}

export function Converter({ lang }: { lang: Lang }) {
  const t = ui[lang].write
  const [text, setText] = useState(t.textDefault)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const out = toSitelenPona(text)
  const unknown = [...new Set(tokenize(text).filter((x) => x.kind === 'unknown').map((x) => x.text))]
  return (
    <section className="tool">
      <h2>{t.textTitle}</h2>
      <label className="field"><span>{t.textLabel}</span>
        <textarea rows={3} value={text} maxLength={2000} spellCheck={false} autoCapitalize="off" lang="tok" onChange={(e) => setText(e.target.value)} />
      </label>
      {unknown.length > 0 && <p className="error" role="status">{t.unknown(unknown.join(', '))}</p>}
      <p className="converted g" role="img" aria-label={text}>{out}</p>
      <button type="button" className="btn" disabled={!out} onClick={async () => {
        await navigator.clipboard.writeText(out)
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), 2000)
      }}>{copied ? t.copied : t.copy}</button>
      <p className="hint">{t.copyNote}</p>
    </section>
  )
}
