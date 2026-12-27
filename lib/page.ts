import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLang, langs, type Lang } from './langs'

export function langOf(value: string): Lang {
  return isLang(value) ? value : notFound()
}
/** Titre, description et versions linguistiques d'une page. `path` commence par / ou est vide. */
export function pageMeta(lang: Lang, path: string, title?: string, description?: string): Metadata {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: `/${lang}${path}`, languages: { ...Object.fromEntries(langs.map((l) => [l, `/${l}${path}`])), 'x-default': `/en${path}` } },
  }
}
