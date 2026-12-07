import { Fragment } from 'react'

export const icon = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
export const Insta = () => icon(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></>)
export const YouTube = () => icon(<><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" /></>)
export const Mail = () => icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>)
export const Phone = () => icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />)

type S = { instagram: string; youtube: string }
export const Socials = ({ s }: { s: S }) => (
  <div className="socials">
    <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><Insta /></a>
    <a href={s.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube"><YouTube /></a>
  </div>
)

// '@handle ↗' from a profile URL
export const handle = (url: string) => '@' + url.replace(/\/+$/, '').split('/').pop()!.replace(/^@/, '') + ' ↗'
export const waLink = (phone: string, text?: string | null) => `https://wa.me/${phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`

// CMS text → JSX: *italic accent*, [link](/url), new line = <br>
export function rich(text?: string | null) {
  return (text ?? '').split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split(/(\*[^*]+\*|\[[^\]]+\]\([^)]+\))/).map((part, j) => {
        if (/^\*[^*]+\*$/.test(part)) return <em key={j}>{part.slice(1, -1)}</em>
        const l = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        return l ? <a key={j} href={l[2]}>{l[1]}</a> : part
      })}
    </Fragment>
  ))
}

export type Btn = { label: string; url: string; style?: string | null; newTab?: boolean | null }
export const Buttons = ({ items, className = 'ctas' }: { items?: Btn[] | null; className?: string }) =>
  items?.length ? (
    <div className={className}>
      {items.map((b) => (
        <a key={b.label + b.url} className={`btn${b.style && b.style !== 'outline' ? ' ' + b.style : ''}`} href={b.url}
          {...(b.newTab && { target: '_blank', rel: 'noreferrer' })}>{b.label}</a>
      ))}
    </div>
  ) : null
