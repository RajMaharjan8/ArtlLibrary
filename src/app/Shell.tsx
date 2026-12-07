import { getSite } from './cms'
import { Buttons, rich } from './ui'

// main + contact footer for every page except the home page (nav lives in layout.tsx)
export default async function Shell({ children }: { children: React.ReactNode }) {
  const { settings: s, services } = await getSite()
  return (
    <>
      <main className="page">{children}</main>
      <footer className="contact">
        <h2>{rich(s.footerHeading)}</h2>
        <p>{s.footerText}</p>
        <Buttons items={s.footerCtas} />
        {/* services: internal links from every page */}
        <nav className="foot-links" aria-label="Services">
          <a href="/character-design">Character design</a>
          {services.map((x) => <a key={x.id} href={`/${x.slug}`}>{x.title}</a>)}
          <a href="/blog">Blog</a>
          <a href="/contact">Contact</a>
        </nav>
        <small>{s.copyright}</small>
      </footer>
    </>
  )
}
