import { src, type Post } from '../cms'

const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// text-first list; a thumbnail only shows when the post has a cover
export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="posts">
      {posts.map((p) => (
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
      ))}
    </ul>
  )
}
