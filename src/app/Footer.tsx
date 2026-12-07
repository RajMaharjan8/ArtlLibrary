import { getSite } from './cms'
import { Buttons, Socials, Insta, YouTube, Mail, Phone, handle, rich, waLink } from './ui'

// the one footer for every page (home included)
export default async function Footer() {
  const { settings: s, services } = await getSite()
  return (
    <footer className="contact" id="contact">
      <h2>{rich(s.footerHeading)}</h2>
      <p>{s.footerText}</p>
      <dl className="reach">
        <div><dt><Mail /> Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
        <div><dt><Phone /> Phone / WhatsApp</dt><dd><a href={waLink(s.phone, s.whatsappMessage)} target="_blank" rel="noreferrer">{s.phone}</a></dd></div>
        <div><dt><Insta /> Instagram</dt><dd><a href={s.instagram} target="_blank" rel="noreferrer">{handle(s.instagram)}</a></dd></div>
        <div><dt><YouTube /> YouTube</dt><dd><a href={s.youtube} target="_blank" rel="noreferrer">{handle(s.youtube)}</a></dd></div>
        {s.linkedin && <div><dt>LinkedIn</dt><dd><a href={s.linkedin} target="_blank" rel="noreferrer">Connect ↗</a></dd></div>}
      </dl>
      <Buttons items={s.footerCtas} />
      <Socials s={s} />
      {/* services: internal links from every page */}
      <nav className="foot-links" aria-label="Services">
        <a href="/character-design">Character design</a>
        {services.map((x) => <a key={x.id} href={`/${x.slug}`}>{x.title}</a>)}
        <a href="/work">Work</a>
        <a href="/blog">Blog</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>
      <small>{s.copyright}</small>
    </footer>
  )
}
