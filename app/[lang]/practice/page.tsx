import type { Metadata } from 'next'
import { Practice } from '../../../components/Practice'
import { langOf } from '../../../lib/page'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ui[langOf((await params).lang)].free.title, robots: { index: false } }
}
export default async function Page({ params }: Props) {
  return <Practice lang={langOf((await params).lang)} />
}
