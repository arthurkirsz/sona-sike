'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { Lang } from '../lib/langs'
import { skipLesson, useReady, useStore } from '../lib/store'
import { ui } from '../lib/ui'

export function StartPractice({ lang, id, skip = false }: { lang: Lang; id: string; skip?: boolean }) {
  const t = ui[lang].lessons
  const ready = useReady()
  const state = useStore()
  const [undo, setUndo] = useState<(() => void) | null>(null)
  const done = ready && !!state.lessons[id]
  return (
    <>
      <div className="actions">
        <Link className="btn main" href={`/${lang}/lessons/${id}/practice`}>{done ? t.again : t.begin}</Link>
        {skip && ready && !done && <button type="button" className="btn" onClick={async () => { const back = await skipLesson(id); setUndo(() => back) }}>{t.skip}</button>}
      </div>
      {skip && <p className="hint" role="status">{undo && done && <>{t.skipped} <button type="button" className="link" onClick={() => { undo(); setUndo(null) }}>{t.undo}</button></>}</p>}
    </>
  )
}
