import { M_PLUS_Rounded_1c } from 'next/font/google'
import localFont from 'next/font/local'

// Un trait rond et régulier, comme celui des glyphes.
export const rounded = M_PLUS_Rounded_1c({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '800'], variable: '--font-text', display: 'swap' })
export const sitelen = localFont({ src: '../public/fonts/nasin-nanpa.woff2', variable: '--font-sitelen', display: 'block', adjustFontFallback: false,
  // Les signes occupent -200 à 1000 : ces mesures les centrent dans leur ligne.
  declarations: [{ prop: 'ascent-override', value: '100%' }, { prop: 'descent-override', value: '20%' }, { prop: 'line-gap-override', value: '0%' }] })
export const fontClasses = `${rounded.variable} ${sitelen.variable}`
