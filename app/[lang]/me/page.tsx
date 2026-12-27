import type { Metadata } from 'next'
import { Me } from '../../../components/Me'
import { langOf, pageMeta } from '../../../lib/page'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return { ...pageMeta(lang, '/me', ui[lang].me.title), robots: { index: false } }
}
export default async function Page({ params }: Props) {
  return <Me lang={langOf((await params).lang)} />
}
