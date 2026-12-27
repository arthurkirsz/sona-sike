export const langs = ['fr', 'en'] as const
export type Lang = (typeof langs)[number]
/** Texte écrit dans chaque langue de l'interface. */
export type L = Record<Lang, string>
export const isLang = (v: string): v is Lang => (langs as readonly string[]).includes(v)
export const langNames: Record<Lang, string> = { fr: 'Français', en: 'English' }
