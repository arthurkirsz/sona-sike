import type { Metadata } from 'next'
import Link from 'next/link'
import { HomeActions } from '../../components/HomeActions'
import { Interlinear, Sitelen } from '../../components/Glyph'
import { Wall } from '../../components/Wall'
import { langOf, pageMeta } from '../../lib/page'
import { REPO, SITE, ui } from '../../lib/ui'

type Props = { params: Promise<{ lang: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMeta(langOf((await params).lang), '')
}

export default async function Home({ params }: Props) {
  const lang = langOf((await params).lang)
  const t = ui[lang].home
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'sona sike', url: `${SITE}/${lang}`, inLanguage: lang, applicationCategory: 'EducationalApplication', operatingSystem: 'Web', description: ui[lang].description, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } }
  return (
    <div className="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="hero">
        <div className="hero-text">
          <h1>{ui[lang].tagline}</h1>
          <p>{t.lead}</p>
          <HomeActions lang={lang} />
        </div>
        <Wall lang={lang} />
      </section>
      <section className="band">
        <div>
          <h2>{t.sentenceTitle}</h2>
          <p>{t.sentenceBody}</p>
        </div>
        <figure className="demo">
          <Interlinear tp="mi moku e kili" lang={lang} />
          <figcaption>{t.sentenceMeaning}</figcaption>
        </figure>
      </section>
      <section className="band laso">
        <div>
          <h2>{t.srsTitle}</h2>
          <p>{t.srsBody}</p>
        </div>
        <ol className="rings">{t.srsSteps.map((s) => <li key={s}><span>{s}</span></li>)}</ol>
      </section>
      <section className="band">
        <div>
          <h2>{t.freeTitle}</h2>
          <p>{t.freeBody}</p>
          <p><a href={REPO}>{t.source}</a></p>
        </div>
        <div>
          <h2>{t.nameTitle}</h2>
          <p>{t.nameBody}</p>
          <p className="name-demo"><Sitelen text="jan Lina" /></p>
          <p><Link className="btn" href={`/${lang}/write`}>{t.nameLink}</Link></p>
        </div>
      </section>
    </div>
  )
}
