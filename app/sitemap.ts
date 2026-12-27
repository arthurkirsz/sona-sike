import type { MetadataRoute } from 'next'
import { lessons } from '../content/lessons'
import { texts } from '../content/texts'
import { langs } from '../lib/langs'
import { wordIds } from '../lib/text'
import { SITE } from '../lib/ui'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/lessons', '/words', '/read', '/write', '/about', ...lessons.map((l) => `/lessons/${l.id}`), ...texts.map((t) => `/read/${t.id}`), ...wordIds.map((w) => `/words/${w}`)]
  return paths.flatMap((p) => langs.map((l) => ({ url: `${SITE}/${l}${p}`, alternates: { languages: Object.fromEntries(langs.map((x) => [x, `${SITE}/${x}${p}`])) } })))
}
