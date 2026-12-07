import { src, type Post } from '../cms'
import LoadMore from './LoadMore'

const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// text-first list; a thumbnail only shows when the post has a cover. `step` adds a "Load more" button.
export default function PostList({ posts, step }: { posts: Post[]; step?: number }) {
  const items = posts.map((p) => (
    <li key={p.id}>
      <a href={`/blog/${p.slug}`}>
        <time dateTime={p.date}>{fmt(p.date)}</time>
        <div>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
        </div>
        {p.cover ? <img src={src(p.cover, 400)} alt="" loading="lazy" /> : <span className="arrow" aria-hidden="true">→</span>}
      </a>
    </li>
  ))
  return step ? <LoadMore step={step}>{items}</LoadMore> : <ul className="posts">{items}</ul>
}
