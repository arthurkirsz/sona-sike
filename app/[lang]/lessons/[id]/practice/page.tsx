import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Practice } from '../../../../../components/Practice'
import { lessonById, lessons } from '../../../../../content/lessons'
import { langOf } from '../../../../../lib/page'

type Props = { params: Promise<{ lang: string; id: string }> }
export const generateStaticParams = () => lessons.map((l) => ({ id: l.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params
  return { title: lessonById.get(id)?.title[langOf(lang)], robots: { index: false } }
}
export default async function Page({ params }: Props) {
  const { lang, id } = await params
  if (!lessonById.has(id)) notFound()
  return <Practice lang={langOf(lang)} id={id} />
}
