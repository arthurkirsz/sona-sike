import type { Lang } from '../lib/langs'
import { REPO, SITE, ui } from '../lib/ui'

/** Ouvre un ticket GitHub déjà rempli avec la page concernée. */
export function Report({ lang, path, what }: { lang: Lang; path: string; what: string }) {
  const t = ui[lang].report
  const q = new URLSearchParams({ title: t.title(what), body: `${SITE}/${lang}${path}\n\n${t.body}\n` })
  return <p className="report"><a href={`${REPO}/issues/new?${q}`} target="_blank" rel="noopener">{t.link}</a> <span>{t.note}</span></p>
}
