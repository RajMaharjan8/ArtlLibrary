import { getSite, src } from './cms'
import { Buttons, waLink } from './ui'

// "hire me" box at the end of posts and service pages: email + WhatsApp (pre-filled) + LinkedIn if set
export default async function Hire({ subject = 'Project enquiry' }: { subject?: string }) {
  const { settings: s } = await getSite()
  const items = [
    { label: 'Email me', url: `mailto:${s.email}?subject=${encodeURIComponent(subject)}`, style: 'solid' },
    { label: 'WhatsApp ↗', url: waLink(s.phone, s.whatsappMessage), style: 'ink', newTab: true },
    ...(s.linkedin ? [{ label: 'LinkedIn ↗', url: s.linkedin, style: 'ink', newTab: true }] : []),
  ]
  return (
    <aside className="author">
      <img src={src(s.avatar, 160)} alt="" />
      <div>
        <b>{s.hireHeading || s.siteName}</b>
        <p>{s.hireText || s.authorBio}</p>
        <Buttons items={items} />
      </div>
    </aside>
  )
}
