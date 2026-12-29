'use client'
import { useEffect, useState } from 'react'
import type { Lang } from '../lib/langs'
import { useNow } from '../lib/now'
import { createSync, deleteSync, groupCode, joinSync, leaveSync, readCode, startSync, syncNow, useSync } from '../lib/sync'
import { ui } from '../lib/ui'

/** Garde la synchro active sur toutes les pages. */
export function Sync() {
  useEffect(startSync, [])
  return null
}

export function Backup({ lang }: { lang: Lang }) {
  const t = ui[lang].sync
  const { code, at, status } = useSync()
  const now = useNow()
  const [joining, setJoining] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function join(form: HTMLFormElement) {
    const typed = readCode(String(new FormData(form).get('code')))
    if (!typed) return setMessage(t.malformed)
    setBusy(true)
    const r = await joinSync(typed)
    setBusy(false)
    setMessage(r === 'ok' ? '' : t[r])
    if (r === 'ok') setJoining(false)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(groupCode(code!))
      setMessage(t.copied)
    } catch {
      setMessage(t.copyByHand)
    }
  }
  const time = (ms: number) => new Intl.DateTimeFormat(lang, now - ms > 72_000_000 ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit' }).format(ms)

  return (
    <section id="sync" className="backup">
      <h2>{t.title}</h2>
      {code ? (
        <>
          <p>{t.on}</p>
          <p className="sync-code" translate="no">{groupCode(code)}</p>
          <p className={status === 'error' ? 'error' : 'hint'} role="status">
            {status === 'busy' ? t.busy : status === 'offline' ? t.waiting : status === 'error' ? t.error : at ? t.done(time(at)) : ''}
            {(status === 'offline' || status === 'error') && <> <button type="button" className="link" onClick={() => void syncNow()}>{t.retry}</button></>}
          </p>
          <div className="actions">
            <button type="button" className="btn main" onClick={copy}>{t.copy}</button>
            <button type="button" className="btn" onClick={() => { if (confirm(t.leaveAsk)) { leaveSync(); setMessage('') } }}>{t.leave}</button>
            <button type="button" className="btn danger" onClick={async () => { if (confirm(t.removeAsk)) setMessage((await deleteSync()) ? t.removed : t.failed) }}>{t.remove}</button>
          </div>
        </>
      ) : (
        <>
          <p>{status === 'gone' ? t.gone : t.off}</p>
          <div className="actions">
            <button type="button" className="btn main" onClick={() => { setMessage(''); void createSync() }}>{t.create}</button>
            {!joining && <button type="button" className="btn" onClick={() => { setMessage(''); setJoining(true) }}>{t.have}</button>}
          </div>
          {joining && (
            <form className="join" onSubmit={(e) => { e.preventDefault(); void join(e.currentTarget) }}>
              <label className="field"><span>{t.label}</span><input name="code" autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} required /></label>
              <button type="submit" className="btn main" disabled={busy}>{t.join}</button>
            </form>
          )}
        </>
      )}
      {message && <p className="hint" role="alert">{message}</p>}
    </section>
  )
}
