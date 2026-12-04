import { EMAIL, PHONE } from './site'

// main + contact footer for every page except the home page (nav lives in layout.tsx)
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="page">{children}</main>
      <footer className="contact">
        <h2>Let's make<br /><em>something together.</em></h2>
        <p>Digital artist & character designer in Nepal, open for freelance illustration, concept art, character design & animation.</p>
        <div className="ctas">
          <a className="btn solid" href={`mailto:${EMAIL}`}>Email me</a>
          <a className="btn" href={`https://wa.me/${PHONE.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
        </div>
        <small>© 2026 Weebonomics · Fan art characters belong to their respective owners.</small>
      </footer>
    </>
  )
}
