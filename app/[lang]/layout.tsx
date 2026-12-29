import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Shell } from '../../components/Shell'
import { Sync } from '../../components/Backup'
import { Offline } from '../../components/Offline'
import { isLang, langs } from '../../lib/langs'
import { SITE, ui } from '../../lib/ui'
import { fontClasses } from '../fonts'
import '../globals.css'

type Props = { params: Promise<{ lang: string }>; children: ReactNode }

export const dynamicParams = false
export const generateStaticParams = () => langs.map((lang) => ({ lang }))
export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffcf33' }, { media: '(prefers-color-scheme: dark)', color: '#1c1638' }],
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const t = ui[lang]
  return {
    metadataBase: new URL(SITE),
    title: { default: t.siteTitle, template: '%s | sona sike' },
    description: t.description,
    applicationName: 'sona sike',
    manifest: `/manifest-${lang}.webmanifest`,
    icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icon-180.png' },
    openGraph: { siteName: 'sona sike', type: 'website', locale: lang === 'fr' ? 'fr_FR' : 'en_US', images: [{ url: `/og-${lang}.png`, width: 1200, height: 630, alt: t.tagline }] },
    twitter: { card: 'summary_large_image' },
  }
}

// Applique le thème choisi avant le premier affichage.
const theme = `try{var t=JSON.parse(localStorage.getItem('sona-sike')).settings.theme;if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`

export default async function Layout({ params, children }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return (
    <html lang={lang} className={fontClasses} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <Shell lang={lang}>{children}</Shell>
        <Offline lang={lang} />
        <Sync />
      </body>
    </html>
  )
}
