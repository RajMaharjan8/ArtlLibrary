import { getSite } from './cms'
import { Buttons, rich } from './ui'

// main + contact footer for every page except the home page (nav lives in layout.tsx)
export default async function Shell({ children }: { children: React.ReactNode }) {
  const { settings: s } = await getSite()
  return (
    <>
      <main className="page">{children}</main>
      <footer className="contact">
        <h2>{rich(s.footerHeading)}</h2>
        <p>{s.footerText}</p>
        <Buttons items={s.footerCtas} />
        <small>{s.copyright}</small>
      </footer>
    </>
  )
}
