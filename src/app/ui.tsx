import { INSTA, YOUTUBE } from './site'

export const icon = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
export const Insta = () => icon(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></>)
export const YouTube = () => icon(<><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" /></>)
export const Mail = () => icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>)
export const Phone = () => icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />)
export const SOCIALS: [href: string, label: string, Icon: () => React.ReactNode][] = [
  [INSTA, 'Instagram', Insta],
  [YOUTUBE, 'YouTube', YouTube],
]
export const Socials = () => (
  <div className="socials">
    {SOCIALS.map(([h, l, I]) => <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} title={l}><I /></a>)}
  </div>
)
