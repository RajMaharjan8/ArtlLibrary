import type { Metadata } from 'next'
import { Inter, Instrument_Serif } from 'next/font/google'
import { SITE, INSTA, YOUTUBE, EMAIL, CRAFT } from './site'
import Nav from './Nav'
import './globals.css'

const sans = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif' })

const title = 'Weebonomics | Digital Artist & Character Designer in Nepal'
const description = 'Weebonomics is a digital artist, character designer and cartoonist in Nepal: character art, cartoon illustration, concept art and 2D animation. Open for freelance work.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  alternates: { canonical: '/' },
  icons: '/art/weebonomics.webp',
  openGraph: { type: 'profile', url: '/', siteName: 'Weebonomics', title, description, images: '/journey/code-3.webp' },
  twitter: { card: 'summary_large_image', title, description, images: '/journey/code-3.webp' },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Weebonomics',
  url: SITE,
  image: `${SITE}/art/weebonomics.webp`,
  jobTitle: ['Digital Artist', 'Character Designer', 'Character Artist', 'Cartoonist'],
  description,
  address: { '@type': 'PostalAddress', addressCountry: 'NP' },
  knowsAbout: ['Cartoon Illustration', 'Digital Art', 'Logo Design', ...CRAFT],
  email: `mailto:${EMAIL}`,
  sameAs: [INSTA, YOUTUBE],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <Nav />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  )
}
