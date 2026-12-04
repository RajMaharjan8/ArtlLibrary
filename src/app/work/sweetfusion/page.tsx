import type { Metadata } from 'next'
import Shell from '../../Shell'
import { SITE, EMAIL } from '../../site'

const title = 'SweetFusion Brand Illustration: Cute Anime Art for a Shop | Weebonomics'
const description = 'Case study: the cute Chopper brand illustration Weebonomics, a character designer in Nepal, made for SweetFusion in Pimbahal, Lalitpur, from agreed rough to final, plus their logo.'

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/work/sweetfusion' },
  openGraph: { title, description, images: '/clients/sweetfusion/final-full.webp' },
}

const ld = {
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: 'SweetFusion brand illustration',
  description,
  image: `${SITE}/clients/sweetfusion/final-full.webp`,
  url: `${SITE}/work/sweetfusion`,
  genre: ['Character design', 'Brand illustration', 'Logo design'],
  creator: { '@type': 'Person', name: 'Weebonomics', url: SITE },
  sourceOrganization: { '@type': 'LocalBusiness', name: 'SweetFusion', address: { '@type': 'PostalAddress', addressLocality: 'Pimbahal, Lalitpur', addressCountry: 'NP' } },
}

const FACTS: [string, string][] = [
  ['Client', 'SweetFusion'],
  ['Location', 'Pimbahal, Lalitpur'],
  ['Delivered', 'Brand illustration · Logo'],
  ['Character', 'Chopper (One Piece)'],
  ['Status', 'In use by the shop'],
]

export default function SweetFusion() {
  return (
    <Shell>
      <header className="case-head">
        <span className="kicker">Client work · Character design</span>
        <h1>SweetFusion <em>brand illustration.</em></h1>
        <p className="lede">A shop in Pimbahal, Lalitpur that wanted something cute everyone would like, a Chopper design agreed on as a rough, and a final the shop now uses.</p>
        <dl className="facts">{FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </header>

      <figure className="case-hero"><img src="/clients/sweetfusion/final-full.webp" alt="SweetFusion brand illustration: Chopper sipping a purple drink with an ice cream, under a yellow Sweet Fusion banner" /></figure>

      <article className="prose case-body">
        <h2>The brief</h2>
        <p className="answer">SweetFusion, a shop in Pimbahal, Lalitpur, was having trouble deciding on a design that would bring in the customers they wanted. They wanted something <strong>cute that everyone would like</strong>, and suggested using the anime character <strong>Chopper</strong>.</p>

        <h2>The rough we agreed on</h2>
        <p>I sketched Chopper sipping from a cup with the shop's name on it, ice cream in hand. The notes on the page were about putting the focus on the ice cream and getting the cup's length right. This is the rough the shop approved.</p>
      </article>

      <div className="case-pair">
        <figure><div className="mat"><img src="/clients/sweetfusion/rough.webp" alt="SweetFusion rough sketch: Chopper sipping from a cup labelled Sweet fusion" loading="lazy" /></div><figcaption><b>Rough</b> The version we agreed on</figcaption></figure>
        <figure><div className="mat tint"><img src="/clients/sweetfusion/final-full.webp" alt="SweetFusion final brand illustration" loading="lazy" /></div><figcaption><b>Final</b> Used by the shop</figcaption></figure>
      </div>

      <article className="prose case-body">
        <h2>The final</h2>
        <p>The final keeps everything from the rough: Chopper, the drink and the ice cream. The cup became a purple and pink drink, and the shop's name moved into a yellow banner above him. SweetFusion started using it.</p>

        <h2>Later: the logo</h2>
        <p>After the illustration, SweetFusion also asked me for a logo. It reuses the same character: Chopper holding a drink and an ice cream in a red circle, under the same yellow banner.</p>
      </article>

      <figure className="case-logo"><img src="/clients/sweetfusion/logo.webp" alt="SweetFusion logo: Chopper with a drink and an ice cream under a yellow Sweet Fusion banner" loading="lazy" /><figcaption>The SweetFusion logo</figcaption></figure>

      <article className="prose case-body">
        <p>Need cute artwork or a logo for your shop? <a href={`mailto:${EMAIL}`}>Email me</a> or see <a href="/character-design">character design</a>.</p>
        <p className="note">Chopper is a character from One Piece by Eiichiro Oda; rights belong to their respective owners.</p>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}
