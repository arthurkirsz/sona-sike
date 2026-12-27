import type { Metadata } from 'next'
import { Review } from '../../../components/Review'
import { langOf, pageMeta } from '../../../lib/page'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return { ...pageMeta(lang, '/review', ui[lang].review.title), robots: { index: false } }
}
export default async function Page({ params }: Props) {
  return <Review lang={langOf((await params).lang)} />
}
