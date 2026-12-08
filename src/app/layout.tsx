import type { Metadata } from 'next'
import { Inter, Instrument_Serif } from 'next/font/google'
import { getSite, lines, src } from './cms'
import Nav from './Nav'
import Protect from './Protect'
import './globals.css'

const sans = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif' })

// every page refreshes its DatoCMS content at most once a minute (must be a literal; matches REVALIDATE in cms.ts)
export const revalidate = 60

// site-wide defaults come from the Home page SEO field in DatoCMS
export async function generateMetadata(): Promise<Metadata> {
  const { settings: s, home } = await getSite()
  const { title, description } = home.seo ?? {}
  const image = home.seo?.image?.url
  return {
    metadataBase: new URL(s.siteUrl),
    title, description,
    alternates: { canonical: '/' },
    verification: { google: 'F-mdeSTr9CLJE10I7nfyf6TAvHRtTJKXiKEUX0HOkeo' }, // Google Search Console
    openGraph: { type: 'profile', url: '/', siteName: s.siteName, title, description, images: image },
    twitter: { card: 'summary_large_image', title, description, images: image },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings: s, home, services } = await getSite()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: s.siteName,
    url: s.siteUrl,
    image: s.avatar?.url,
    jobTitle: lines(s.jobTitles),
    description: home.seo?.description,
    address: { '@type': 'PostalAddress', addressCountry: 'NP' },
    knowsAbout: [...lines(s.topics), ...lines(s.disciplines)],
    email: `mailto:${s.email}`,
    sameAs: [s.instagram, s.youtube, s.linkedin].filter(Boolean),
    makesOffer: [{ name: 'Character design', url: '/character-design' }, ...services.map((x) => ({ name: x.title, url: `/${x.slug}` }))]
      .map((o) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.name, url: s.siteUrl + o.url } })),
  }
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <Protect />
        <Nav />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  )
}
