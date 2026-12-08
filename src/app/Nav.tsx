import { getSite, src } from './cms'
import { Socials } from './ui'

// one header for every page. Menus open on hover and keyboard focus (CSS :focus-within), no JS.
const Caret = () => <svg className="caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>

const PAGES: [href: string, label: string][] = [['/character-design', 'Character Design'], ['/about', 'About'], ['/faq', 'FAQ']]

export default async function Nav() {
  const { settings: s, works, posts, caseStudies, services } = await getSite()
  const cs = caseStudies.find((c) => c.slug === s.featuredCaseStudy?.slug) ?? caseStudies[0]
  type L = [href: string, title: string, sub: string]
  const portfolio: L[] = [
    ['/work', 'All work', 'Character art and illustration'],
    ...(cs ? [[`/work/${cs.slug}`, 'Client work', `${cs.title} brand illustration`] as L] : []),
    ['/motion', 'Motion', '2D character animation'],
  ]
  const offer: L[] = [['/character-design', 'Character design', 'Have your character drawn'], ...services.map((x) => [`/${x.slug}`, x.title, x.summary] as L)]
  const links = (ls: L[]) => ls.map(([h, t, sub]) => <a key={h} href={h}><b>{t}</b><span>{sub}</span></a>)
  return (
    <nav className="nav" aria-label="Main">
      <a href="/" className="brand"><img src={src(s.avatar, 96)} alt="" />{s.siteName}</a>

      <ul className="menu">
        <li className="has mega-host">
          <a href="/work" aria-haspopup="true">Work <Caret /></a>
          <div className="mega">
            <div className="mega-in">
              <div className="mega-links">
                <span className="kicker">Portfolio</span>
                {links(portfolio)}
              </div>
              <div className="mega-links mega-services">
                <span className="kicker">Services</span>
                <div>{links(offer)}</div>
              </div>
              <div className="mega-works">
                <span className="kicker">Selected pieces</span>
                <div>
                  {works.slice(0, 3).map((w) => (
                    <a key={w.id} href={`/work/${w.slug}`}>
                      <img src={src(w.colour, 300)} alt="" loading="lazy" />
                      <span>{w.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </li>
        <li><a href="/character-design">Character Design</a></li>
        <li className="has">
          <a href="/blog" aria-haspopup="true">Blog <Caret /></a>
          <div className="drop">
            <div className="drop-in">
              <span className="kicker">Latest posts</span>
              {posts.slice(0, 4).map((p) => <a key={p.id} href={`/blog/${p.slug}`}>{p.title}</a>)}
              <a href="/blog" className="all">All posts →</a>
            </div>
          </div>
        </li>
        <li><a href="/about">About</a></li>
        <li><a href="/faq">FAQ</a></li>
      </ul>

      <Socials s={s} />
      <a href="/contact" className="talk">Let&apos;s talk</a>

      {/* phones: native disclosure, no JS */}
      <details className="mnav">
        <summary aria-label="Menu"><i /></summary>
        <div className="mnav-panel">
          <a href="/work" className="big">Work</a>
          <div className="mnav-sub">
            {works.map((w) => <a key={w.id} href={`/work/${w.slug}`}>{w.title}</a>)}
            {caseStudies.map((c) => <a key={c.id} href={`/work/${c.slug}`}>{c.title}</a>)}
            <a href="/motion">Motion</a>
          </div>
          <a href="/blog" className="big">Blog</a>
          {PAGES.map(([h, l]) => <a key={h} href={h} className="big">{l}</a>)}
          <div className="mnav-sub">{services.map((x) => <a key={x.id} href={`/${x.slug}`}>{x.title}</a>)}</div>
          <a href="/contact" className="big">Contact</a>
          <Socials s={s} />
        </div>
      </details>
    </nav>
  )
}
