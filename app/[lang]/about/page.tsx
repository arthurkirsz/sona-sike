import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import type { Lang } from '../../../lib/langs'
import { langOf, pageMeta } from '../../../lib/page'
import { REPO, ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = langOf((await params).lang)
  return pageMeta(lang, '/about', ui[lang].nav.about)
}
const A = ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>

const body: Record<Lang, ReactNode> = {
  fr: (
    <>
      <h1>À propos</h1>
      <p className="lead">sona sike veut dire « le savoir en cercle » : ce qu’on apprend, et qui revient.</p>
      <h2>Le toki pona</h2>
      <p>Sonja Lang a créé cette langue et l’a présentée en 2001. Son nom veut dire « le parler bon », ou « simple ». Son premier livre, <i>Toki Pona : la langue du bien</i>, paru en anglais en 2014, décrit environ 120 mots. Une communauté mondiale la parle, l’écrit, la chante et la fait évoluer.</p>
      <p>Avec si peu de mots, on ne traduit pas : on se demande ce qu’on veut vraiment dire. Un café peut être une eau noire, une eau forte ou une eau du matin. C’est l’intérêt de la langue, et la raison pour laquelle les traductions de cette app sont des exemples, jamais la seule bonne réponse.</p>
      <h2>Quels mots, quelle grammaire</h2>
      <p>Les leçons couvrent les mots classés « essentiels » et « courants » par l’enquête d’usage de Linku. On trouve donc des mots absents du premier livre, comme leko ou soko. Les personnes qui parlent toki pona ne sont pas toujours d’accord entre elles, et les leçons suivent l’usage le plus répandu.</p>
      <h2>Aller plus loin</h2>
      <ul>
        <li><A href="https://tokipona.org">tokipona.org</A>, le site officiel, avec les livres de Sonja Lang</li>
        <li><A href="https://linku.la">linku.la</A>, le dictionnaire de la communauté</li>
        <li><A href="https://sona.pona.la">sona.pona.la</A>, le wiki</li>
        <li><A href="https://lipu-sona.pona.la">lipu sona pona</A>, un cours libre et complet, en anglais</li>
      </ul>
      <h2>Tes données</h2>
      <p>Ta progression reste dans ton navigateur, sauf si tu crées un code de synchro. Dans ce cas, une copie est gardée en ligne, rangée sous une empreinte du code : ni ton nom, ni ton adresse, ni le code lui-même n’y figurent. Tu peux la supprimer à tout moment depuis la page Moi. Pas de compte, pas de mesure d’audience. Seule la langue de l’interface est retenue dans un cookie, quand tu en changes. L’hébergeur, Vercel, reçoit les données techniques habituelles de toute visite, comme l’adresse IP.</p>
      <h2>Sources et licences</h2>
      <ul>
        <li>Définitions, étymologies et enregistrements de kala Asi : <A href="https://github.com/lipu-linku/sona">sona Linku</A>, <A href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</A></li>
        <li>Signes : police <A href="https://github.com/etbcor/nasin-nanpa">nasin-nanpa</A> de jan Itan, licence MIT</li>
        <li>Révisions : algorithme FSRS, bibliothèque <A href="https://github.com/open-spaced-repetition/ts-fsrs">ts-fsrs</A>, licence MIT</li>
        <li>Leçons, phrases et histoires de l’app : <A href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</A></li>
        <li>Code : <A href={REPO}>GitHub</A>, licence MIT</li>
      </ul>
      <p>Une erreur, une phrase bancale, une langue à ajouter ? <A href={`${REPO}/issues`}>Dis-le sur GitHub</A>. Ce projet n’est affilié ni à Sonja Lang ni à Linku.</p>
    </>
  ),
  en: (
    <>
      <h1>About</h1>
      <p className="lead">sona sike means “knowledge in a circle”: what you learn, and what comes back.</p>
      <h2>Toki pona</h2>
      <p>Sonja Lang created this language and introduced it in 2001. Its name means “the good way of speaking”, or “simple”. Her first book, <i>Toki Pona: The Language of Good</i> (2014), describes about 120 words. A worldwide community speaks it, writes it, sings it and keeps it evolving.</p>
      <p>With so few words, you don’t translate: you ask yourself what you really mean. Coffee can be dark water, strong water or morning water. That is the point of the language, and the reason the translations in this app are examples, never the only right answer.</p>
      <h2>Which words, which grammar</h2>
      <p>The lessons cover the words ranked “core” and “common” by Linku’s usage survey. So you will meet words missing from the first book, such as leko or soko. Speakers of toki pona don’t always agree with each other, and the lessons follow the most widespread usage.</p>
      <h2>Going further</h2>
      <ul>
        <li><A href="https://tokipona.org">tokipona.org</A>, the official site, with Sonja Lang’s books</li>
        <li><A href="https://linku.la">linku.la</A>, the community dictionary</li>
        <li><A href="https://sona.pona.la">sona.pona.la</A>, the wiki</li>
        <li><A href="https://lipu-sona.pona.la">lipu sona pona</A>, a free and thorough course</li>
      </ul>
      <h2>Your data</h2>
      <p>Your progress stays in your browser, unless you create a sync code. In that case a copy is kept online, filed under a fingerprint of the code: it holds neither your name, nor your address, nor the code itself. You can delete it at any time from the Me page. No account, no analytics. Only the interface language is kept in a cookie, when you change it. The host, Vercel, receives the usual technical data of any visit, such as the IP address.</p>
      <h2>Sources and licences</h2>
      <ul>
        <li>Definitions, etymologies and recordings by kala Asi: <A href="https://github.com/lipu-linku/sona">sona Linku</A>, <A href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</A></li>
        <li>Signs: the <A href="https://github.com/etbcor/nasin-nanpa">nasin-nanpa</A> font by jan Itan, MIT licence</li>
        <li>Reviews: the FSRS algorithm, <A href="https://github.com/open-spaced-repetition/ts-fsrs">ts-fsrs</A> library, MIT licence</li>
        <li>Lessons, sentences and stories in the app: <A href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</A></li>
        <li>Code: <A href={REPO}>GitHub</A>, MIT licence</li>
      </ul>
      <p>A mistake, an awkward sentence, a language to add? <A href={`${REPO}/issues`}>Say so on GitHub</A>. This project is not affiliated with Sonja Lang or Linku.</p>
    </>
  ),
}
export default async function Page({ params }: Props) {
  return <article className="page prose">{body[langOf((await params).lang)]}</article>
}
