import type { Metadata } from 'next'
import Shell from '../Shell'
import { getSite, meta } from '../cms'
import { Insta, YouTube, Mail, Phone, rich, handle, waLink } from '../ui'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).contact.seo), alternates: { canonical: '/contact' } }
}

export default async function Contact() {
  const { contact: p, settings: s } = await getSite()
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">{p.kicker}</span>
        <h1>{rich(p.heading)}</h1>
        <p className="lede">{rich(p.lede)}</p>
      </header>
      <dl className="reach light">
        <div><dt><Mail /> Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
        <div><dt><Phone /> Phone / WhatsApp</dt><dd><a href={waLink(s.phone, s.whatsappMessage)} target="_blank" rel="noreferrer">{s.phone}</a></dd></div>
        <div><dt><Insta /> Instagram</dt><dd><a href={s.instagram} target="_blank" rel="noreferrer">{handle(s.instagram)}</a></dd></div>
        <div><dt><YouTube /> YouTube</dt><dd><a href={s.youtube} target="_blank" rel="noreferrer">{handle(s.youtube)}</a></dd></div>
        {s.linkedin && <div><dt>LinkedIn</dt><dd><a href={s.linkedin} target="_blank" rel="noreferrer">Connect on LinkedIn ↗</a></dd></div>}
      </dl>
    </Shell>
  )
}
