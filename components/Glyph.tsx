import { gloss } from '../content/glosses'
import { glyph, toSitelenPona, tokenize } from '../lib/text'
import type { L, Lang } from '../lib/langs'

export const Glyph = ({ word, className = '' }: { word: string; className?: string }) => (
  <span className={`g ${className}`} aria-hidden="true">{glyph(word)}</span>
)
export const Sitelen = ({ text, className = '' }: { text: string; className?: string }) => (
  <span className={`g ${className}`} aria-hidden="true">{toSitelenPona(text)}</span>
)
/** Dans une phrase, une particule se résume à son rôle, et un pronom peut marquer la possession. */
const inSentence: Record<string, L> = {
  mi: { fr: 'moi', en: 'I, me' }, sina: { fr: 'toi', en: 'you' }, li: { fr: 'verbe', en: 'verb' }, e: { fr: 'objet', en: 'object' },
  la: { fr: 'contexte', en: 'context' }, pi: { fr: 'groupe', en: 'group' }, o: { fr: 'ordre, appel', en: 'command, call' },
  en: { fr: 'et', en: 'and' }, a: { fr: 'ah !', en: 'ah!' }, ala: { fr: 'non, pas', en: 'no, not' },
}
export const shortGloss = (word: string, lang: Lang) => inSentence[word]?.[lang] ?? gloss(word, lang).split(',')[0]!

/** Une phrase, mot à mot : signe, mot, sens. */
export function Interlinear({ tp, lang }: { tp: string; lang: Lang }) {
  return (
    <span className="inter" lang="tok">
      {tokenize(tp).filter((t) => t.kind !== 'other').map((t, i) => (
        <span key={i} className="inter-word">
          <Sitelen text={t.text} />
          <b>{t.text}</b>
          <small lang={lang}>{t.kind === 'word' ? shortGloss(t.text, lang) : ''}</small>
        </span>
      ))}
    </span>
  )
}
