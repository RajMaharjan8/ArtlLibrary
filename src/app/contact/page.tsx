import type { Metadata } from 'next'
import Shell from '../Shell'
import { EMAIL, PHONE, INSTA, YOUTUBE } from '../site'
import { Insta, YouTube, Mail, Phone } from '../ui'

export const metadata: Metadata = {
  title: 'Contact | Hire Weebonomics, Character Designer in Nepal',
  description: `Hire Weebonomics, a digital artist and character designer in Nepal. Email ${EMAIL} or WhatsApp ${PHONE}.`,
  alternates: { canonical: '/contact' },
}

export default function Contact() {
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">Contact</span>
        <h1>Get in <em>touch.</em></h1>
        <p className="lede">Open for freelance illustration, concept art, character design and animation. Email or WhatsApp is the easiest way to reach me.</p>
      </header>
      <dl className="reach light">
        <div><dt><Mail /> Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
        <div><dt><Phone /> Phone / WhatsApp</dt><dd><a href={`https://wa.me/${PHONE.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{PHONE}</a></dd></div>
        <div><dt><Insta /> Instagram</dt><dd><a href={INSTA} target="_blank" rel="noreferrer">@weebonomics101 ↗</a></dd></div>
        <div><dt><YouTube /> YouTube</dt><dd><a href={YOUTUBE} target="_blank" rel="noreferrer">@weebonomics_101 ↗</a></dd></div>
      </dl>
    </Shell>
  )
}
