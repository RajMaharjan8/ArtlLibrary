import Shell from '../Shell'
import PostList from './PostList'
import { POSTS } from './posts'

export const PER_PAGE = 5
export const PAGES = Math.ceil(POSTS.length / PER_PAGE)
export const pageHref = (n: number) => (n === 1 ? '/blog' : `/blog/page/${n}`)

export default function BlogIndex({ page }: { page: number }) {
  const posts = POSTS.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const link = (n: number, label: string) =>
    n >= 1 && n <= PAGES ? <a href={pageHref(n)}>{label}</a> : <span aria-hidden="true">{label}</span>
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">Blog{page > 1 && ` · Page ${page} of ${PAGES}`}</span>
        <h1>Notes from <em>the desk.</em></h1>
        <p className="lede">Character design, cartoon illustration and digital art, written down.</p>
      </header>
      <PostList posts={posts} />
      {PAGES > 1 && (
        <nav className="pager" aria-label="Blog pages">
          {link(page - 1, '← Newer')}
          <ol>
            {Array.from({ length: PAGES }, (_, i) => i + 1).map((n) => (
              <li key={n}>{n === page ? <span aria-current="page">{n}</span> : <a href={pageHref(n)}>{n}</a>}</li>
            ))}
          </ol>
          {link(page + 1, 'Older →')}
        </nav>
      )}
    </Shell>
  )
}
