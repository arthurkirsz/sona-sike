'use client'
import { useRef, useState } from 'react'
import { taughtWords } from '../content/glosses'
import type { Lang } from '../lib/langs'
import { useNow } from '../lib/now'
import { DAY, dayKey, strength } from '../lib/srs'
import { useSync } from '../lib/sync'
import { activeCards, byDay, getState, merge, parse, replaceState, reset, setSettings, useReady, useStore, type Settings } from '../lib/store'
import { ui } from '../lib/ui'
import { Backup } from './Backup'
import { Wall } from './Wall'

export function Me({ lang }: { lang: Lang }) {
  const t = ui[lang].me
  const ready = useReady()
  const state = useStore()
  const now = useNow()
  const synced = useSync().code !== null
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  if (!ready) return <div className="page wide" aria-busy="true"><h1>{t.title}</h1></div>

  const levels = taughtWords.map((w) => strength(state.cards, w))
  const since = dayKey(now - 30 * DAY)
  const days = byDay(state)
  const recent = Object.entries(days).filter(([d, v]) => d >= since && v.n > 0)
  const n = recent.reduce((a, [, d]) => a + d.n, 0)
  const ok = recent.reduce((a, [, d]) => a + d.ok, 0)
  const week = Array.from({ length: 7 }, (_, i) => ({ at: now + i * DAY, key: dayKey(now + i * DAY), n: 0 }))
  for (const c of Object.values(activeCards(state))) {
    const k = dayKey(Math.max(c.due, now))
    const d = week.find((x) => x.key === k)
    if (d) d.n++
  }
  const max = Math.max(1, ...week.map((d) => d.n))
  const s = state.settings
  const stats = [
    [levels.filter((l) => l > 0).length, t.known], [levels.filter((l) => l >= 3).length, t.solid],
    [n ? `${Math.round((ok / n) * 100)} %` : '…', t.recall], [Object.values(days).filter((d) => d.n > 0).length, t.days],
  ] as const
  const toggle = (k: 'production' | 'glyphs' | 'listening' | 'sentences' | 'sound') => (
    <label className="check"><input type="checkbox" checked={s[k]} onChange={(e) => setSettings({ [k]: e.target.checked })} /><span>{t[k]}</span></label>
  )
  const applyTheme = (theme: Settings['theme']) => {
    setSettings({ theme })
    if (theme === 'auto') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = theme
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(getState())], { type: 'application/json' }))
    a.download = `sona-sike-${dayKey(Date.now())}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function read(f: File) {
    try {
      const next = parse(await f.text())
      if (!confirm(synced ? t.importMerge : t.importAsk)) return
      // Avec la synchro, on ajoute : un remplacement serait défait par les autres appareils.
      if (synced) replaceState(merge(getState(), next))
      else { replaceState(next); applyTheme(next.settings.theme) }
      setMessage({ ok: true, text: t.importOk })
    } catch {
      setMessage({ ok: false, text: t.importBad })
    }
  }
  return (
    <div className="page wide me">
      <h1>{t.title}</h1>
      <dl className="stats">{stats.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      <Backup lang={lang} />
      <div className="me-wall"><Wall lang={lang} /></div>
      <section>
        <h2>{t.week}</h2>
        <ol className="week">
          {week.map((d, i) => (
            <li key={d.key}><b>{d.n}</b><i style={{ height: `${(d.n / max) * 100}%` }} /><span>{i === 0 ? t.today : new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(d.at)}</span></li>
          ))}
        </ol>
      </section>
      <section className="settings">
        <h2>{t.settings}</h2>
        <label className="field"><span>{t.session}</span>
          <select value={s.session} onChange={(e) => setSettings({ session: Number(e.target.value) })}>{[...new Set([10, 20, 40, 80, s.session])].sort((a, b) => a - b).map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label className="field"><span>{t.retention}</span>
          <select value={s.retention} onChange={(e) => setSettings({ retention: Number(e.target.value) })}>{[...new Set([0.8, 0.85, 0.9, 0.95, s.retention])].sort().map((x) => <option key={x} value={x}>{Math.round(x * 100)} %</option>)}</select>
        </label>
        <p className="hint">{t.retentionHelp}</p>
        {toggle('production')}{toggle('glyphs')}{toggle('listening')}{toggle('sentences')}{toggle('sound')}
        <label className="field"><span>{t.theme}</span>
          <select value={s.theme} onChange={(e) => applyTheme(e.target.value as Settings['theme'])}>{(['auto', 'light', 'dark'] as const).map((x) => <option key={x} value={x}>{t.themes[x]}</option>)}</select>
        </label>
      </section>
      <section>
        <h2>{t.backup}</h2>
        <p>{t.backupBody}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={download}>{t.export}</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>{t.import}</button>
          <button type="button" className="btn danger" onClick={() => { if (confirm(synced ? t.resetAll : t.resetAsk)) reset() }}>{t.reset}</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void read(f) }} />
        {message && <p className={message.ok ? 'hint' : 'error'} role="status">{message.text}</p>}
      </section>
    </div>
  )
}
